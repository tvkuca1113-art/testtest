'use server';

/**
 * Purchase-order creation and status changes.
 *
 * All arithmetic goes through src/lib/purchase-orders.ts, so the totals stored
 * here are the same numbers the screen, the CSV and the printable page show.
 */
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import {
  buildPurchaseOrders,
  canTransition,
  type OfferForOrder,
  type OrderRequestLine,
  type PurchaseOrderStatus,
} from '@/lib/purchase-orders';
import { AuthorizationError, requireMember } from '@/server/auth';
import { recordAnalytics, recordAudit } from '@/server/audit';

export interface FormState {
  error?: string;
  message?: string;
}

/**
 * The basket arrives as a JSON array so one submit can create several orders:
 *   [{ masterProductId, quantity, preferredSupplierId? }]
 */
const basketSchema = z
  .array(
    z.object({
      masterProductId: z.string().uuid(),
      quantity: z
        .string()
        .trim()
        .transform((value) => value.replace(',', '.'))
        .refine((value) => Number(value) > 0, 'Količina mora biti veća od 0.'),
      preferredSupplierId: z.string().uuid().nullable().optional(),
    }),
  )
  .min(1, 'Odaberite barem jedan proizvod.')
  .max(500, 'Najviše 500 stavki po narudžbi.');

export async function createPurchaseOrdersAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireMember();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }
  const { supabase, org, user, plan } = context;

  if (!plan.features.purchaseOrders) {
    return { error: `Narudžbenice nisu uključene u paket "${plan.name}".` };
  }

  let basket: unknown;
  try {
    basket = JSON.parse(String(formData.get('basket') ?? '[]'));
  } catch {
    return { error: 'Košarica nije ispravna.' };
  }
  const parsed = basketSchema.safeParse(basket);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Provjerite odabrane stavke.' };

  const notes = String(formData.get('notes') ?? '').trim().slice(0, 2000) || null;
  const productIds = parsed.data.map((item) => item.masterProductId);

  /* ── load the products and their current, trusted offers ───────────────── */
  const { data: products, error: productError } = await supabase
    .from('master_products')
    .select('id, name, internal_sku, base_unit')
    .eq('org_id', org.id)
    .in('id', productIds);
  if (productError) return { error: `Ne mogu učitati proizvode: ${productError.message}` };

  const { data: offers, error: offerError } = await supabase
    .from('v_current_offers')
    .select('*')
    .eq('org_id', org.id)
    .in('master_product_id', productIds);
  if (offerError) return { error: `Ne mogu učitati ponude: ${offerError.message}` };

  const offersByProduct = new Map<string, OfferForOrder[]>();
  for (const offer of offers ?? []) {
    // Only reviewed matches may drive a purchase — an unconfirmed guess must
    // never end up on a real order to a real supplier.
    if (offer.match_status !== 'auto_matched' && offer.match_status !== 'confirmed') continue;
    if (!offer.master_product_id) continue;
    const list = offersByProduct.get(offer.master_product_id) ?? [];
    list.push({
      supplierProductId: offer.supplier_product_id,
      supplierId: offer.supplier_id,
      supplierName: offer.supplier_name,
      supplierSku: offer.supplier_sku,
      effectiveNetUnitCost: offer.effective_unit_cost,
      vatRate: offer.vat_rate,
      currency: offer.currency,
      stockQty: offer.stock_qty,
      minOrderQty: null,
    });
    offersByProduct.set(offer.master_product_id, list);
  }

  const productById = new Map((products ?? []).map((p) => [p.id, p]));
  const requests: OrderRequestLine[] = [];
  for (const item of parsed.data) {
    const product = productById.get(item.masterProductId);
    if (!product) continue;
    requests.push({
      masterProductId: product.id,
      productName: product.name,
      internalSku: product.internal_sku,
      baseUnit: product.base_unit,
      quantity: item.quantity,
      offers: offersByProduct.get(product.id) ?? [],
      preferredSupplierId: item.preferredSupplierId ?? null,
    });
  }

  const result = buildPurchaseOrders(requests, org.base_currency);
  if (result.drafts.length === 0) {
    return {
      error:
        result.skipped[0]?.reason ??
        'Nijedna stavka nema potvrđenu ponudu dobavljača. Potvrdite poklapanja pa pokušajte ponovo.',
    };
  }

  /* ── persist one order per supplier ────────────────────────────────────── */
  const createdIds: string[] = [];
  for (const draft of result.drafts) {
    const { data: numberData, error: numberError } = await supabase.rpc('next_order_number', {
      target_org: org.id,
    });
    if (numberError || !numberData) {
      return { error: `Ne mogu dodijeliti broj narudžbenice: ${numberError?.message ?? 'nepoznato'}` };
    }

    const { data: order, error: orderError } = await supabase
      .from('purchase_orders')
      .insert({
        org_id: org.id,
        supplier_id: draft.supplierId,
        order_number: numberData,
        currency: draft.currency,
        status: 'draft',
        total_net: draft.totalNet.toFixed(2),
        total_vat: draft.totalVat.toFixed(2),
        total_gross: draft.totalGross.toFixed(2),
        notes,
        created_by: user.id,
      })
      .select('id')
      .single();
    if (orderError || !order) {
      return { error: `Narudžbenica nije kreirana: ${orderError?.message ?? 'nepoznato'}` };
    }

    const items = draft.lines.map((line) => {
      const offer = (offersByProduct.get(line.masterProductId) ?? []).find(
        (o) => o.supplierId === draft.supplierId,
      );
      return {
        org_id: org.id,
        purchase_order_id: order.id,
        master_product_id: line.masterProductId,
        supplier_product_id: offer?.supplierProductId ?? null,
        // Denormalised so a later rename cannot rewrite an issued order.
        product_name: line.productName,
        internal_sku: line.internalSku,
        supplier_sku: line.supplierSku,
        base_unit: line.baseUnit,
        quantity: line.quantity.toString(),
        unit_cost: line.unitCost.toString(),
        vat_rate: line.vatRate.toString(),
        line_net: line.lineNet.toFixed(2),
        line_vat: line.lineVat.toFixed(2),
        line_gross: line.lineGross.toFixed(2),
        overridden: line.overridden,
        cost_vs_cheapest: line.costVsCheapest.toString(),
      };
    });

    const { error: itemError } = await supabase.from('purchase_order_items').insert(items);
    if (itemError) {
      // Roll back the header so a half-written order never appears in the list.
      await supabase.from('purchase_orders').delete().eq('id', order.id).eq('org_id', org.id);
      return { error: `Stavke narudžbenice nisu spremljene: ${itemError.message}` };
    }

    createdIds.push(order.id);
    await recordAudit(supabase, {
      orgId: org.id,
      actorId: user.id,
      action: 'purchase_order.created',
      entityType: 'purchase_order',
      entityId: order.id,
      metadata: { supplier_id: draft.supplierId, lines: draft.lines.length },
    });
  }

  await recordAnalytics(supabase, 'purchase_order_created', {
    orgId: org.id,
    userId: user.id,
    value: createdIds.length,
  });

  revalidatePath('/narudzbenice');
  const first = createdIds[0];
  if (createdIds.length === 1 && first) redirect(`/narudzbenice/${first}`);
  redirect('/narudzbenice');
}

const STATUSES = ['draft', 'sent', 'confirmed', 'cancelled'] as const;

export async function updateOrderStatusAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireMember();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }
  const { supabase, org, user } = context;

  const parsed = z
    .object({ id: z.string().uuid(), status: z.enum(STATUSES) })
    .safeParse({ id: formData.get('id'), status: formData.get('status') });
  if (!parsed.success) return { error: 'Neispravan status.' };

  const { data: order } = await supabase
    .from('purchase_orders')
    .select('id, status')
    .eq('id', parsed.data.id)
    .eq('org_id', org.id)
    .maybeSingle();
  if (!order) return { error: 'Narudžbenica nije pronađena.' };

  const from = order.status as PurchaseOrderStatus;
  const to = parsed.data.status as PurchaseOrderStatus;
  if (!canTransition(from, to)) {
    return { error: `Prelaz iz statusa "${from}" u "${to}" nije dozvoljen.` };
  }

  const { error } = await supabase
    .from('purchase_orders')
    .update({ status: to, sent_at: to === 'sent' ? new Date().toISOString() : null })
    .eq('id', order.id)
    .eq('org_id', org.id);
  if (error) return { error: `Status nije promijenjen: ${error.message}` };

  await recordAudit(supabase, {
    orgId: org.id,
    actorId: user.id,
    action: 'purchase_order.status_changed',
    entityType: 'purchase_order',
    entityId: order.id,
    metadata: { from, to },
  });

  revalidatePath('/narudzbenice');
  revalidatePath(`/narudzbenice/${order.id}`);
  return { message: 'Status je promijenjen.' };
}
