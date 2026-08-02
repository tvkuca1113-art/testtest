'use server';

/** Master product CRUD. Members may create and edit; only owners may delete. */
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { normalizeEan, normalizeProductName } from '@/lib/normalize';
import { allUnitCodes } from '@/lib/units';
import { checkLimit } from '@/lib/plans';
import { AuthorizationError, requireMember, requireOwner } from '@/server/auth';
import { recordAudit } from '@/server/audit';
import { recomputeOffersForProduct } from '@/server/recompute';

export interface FormState {
  error?: string;
  message?: string;
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value === '' || value === undefined ? null : value));

const numeric = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ?? '').replace(',', '.'))
    .refine((value) => value === '' || !Number.isNaN(Number(value)), `${label} mora biti broj.`)
    .refine(
      (value) => value === '' || (Number(value) >= min && Number(value) <= max),
      `${label} mora biti između ${min} i ${max}.`,
    );

const productSchema = z.object({
  name: z.string().trim().min(1, 'Naziv je obavezan.').max(300, 'Naziv je predugačak.'),
  internalSku: optionalText(64),
  brand: optionalText(120),
  mpn: optionalText(120),
  ean: optionalText(20),
  category: optionalText(120),
  baseUnit: z.string().trim().refine((v) => allUnitCodes().includes(v), 'Nepoznata jedinica mjere.'),
  packQty: numeric('Količina u pakovanju', 0.000001, 1_000_000),
  currentSalePrice: numeric('Prodajna cijena', 0, 100_000_000),
  salePriceIncludesVat: z.union([z.literal('on'), z.literal(''), z.undefined()]).transform((v) => v === 'on'),
  vatRate: numeric('Stopa PDV-a', 0, 100),
  minMarginPct: numeric('Ciljana marža', 0, 99.99),
});

function readForm(formData: FormData) {
  return productSchema.safeParse({
    name: formData.get('name'),
    internalSku: formData.get('internalSku') ?? '',
    brand: formData.get('brand') ?? '',
    mpn: formData.get('mpn') ?? '',
    ean: formData.get('ean') ?? '',
    category: formData.get('category') ?? '',
    baseUnit: formData.get('baseUnit') ?? 'kom',
    packQty: formData.get('packQty') ?? '1',
    currentSalePrice: formData.get('currentSalePrice') ?? '',
    salePriceIncludesVat: formData.get('salePriceIncludesVat') ?? '',
    vatRate: formData.get('vatRate') ?? '',
    minMarginPct: formData.get('minMarginPct') ?? '',
  });
}

export async function createProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireMember();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Provjerite podatke.' };
  const values = parsed.data;

  const { data: usage } = await context.supabase.rpc('org_usage', { target_org: context.org.id });
  const snapshot = usage?.[0];
  const limit = checkLimit(
    context.plan,
    {
      suppliers: snapshot?.suppliers ?? 0,
      masterProducts: snapshot?.master_products ?? 0,
      importsThisMonth: snapshot?.imports_this_month ?? 0,
      members: snapshot?.members ?? 0,
    },
    'master_products',
  );
  if (!limit.allowed) return { error: limit.message };

  // A wrong EAN is worse than none: Layer 1 matches on it with full confidence.
  const ean = values.ean ? normalizeEan(values.ean) : null;
  if (values.ean && !ean) {
    return { error: 'EAN nije ispravan (provjerite kontrolnu cifru).' };
  }

  const { data, error } = await context.supabase
    .from('master_products')
    .insert({
      org_id: context.org.id,
      name: values.name,
      normalized_name: normalizeProductName(values.name),
      internal_sku: values.internalSku,
      brand: values.brand,
      mpn: values.mpn,
      ean,
      category: values.category,
      base_unit: values.baseUnit,
      pack_qty: values.packQty === '' ? '1' : values.packQty,
      current_sale_price: values.currentSalePrice === '' ? null : values.currentSalePrice,
      sale_price_includes_vat: values.salePriceIncludesVat,
      vat_rate: values.vatRate === '' ? context.org.default_vat_rate : values.vatRate,
      min_margin_pct: values.minMarginPct === '' ? context.org.default_target_margin : values.minMarginPct,
    })
    .select('id')
    .single();

  if (error) {
    if (error.code === '23505') return { error: 'Proizvod sa tom internom šifrom ili EAN-om već postoji.' };
    return { error: `Proizvod nije spremljen: ${error.message}` };
  }

  await recordAudit(context.supabase, {
    orgId: context.org.id,
    actorId: context.user.id,
    action: 'product.created',
    entityType: 'master_product',
    entityId: data.id,
  });

  revalidatePath('/proizvodi');
  revalidatePath('/poredjenje');
  return { message: 'Proizvod je dodan.' };
}

export async function updateProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireMember();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const id = z.string().uuid().safeParse(formData.get('id'));
  if (!id.success) return { error: 'Neispravan proizvod.' };

  const parsed = readForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Provjerite podatke.' };
  const values = parsed.data;

  const ean = values.ean ? normalizeEan(values.ean) : null;
  if (values.ean && !ean) {
    return { error: 'EAN nije ispravan (provjerite kontrolnu cifru).' };
  }

  // Changing the base unit changes what every stored effective cost MEANS, so
  // we detect it and re-derive the offers below.
  const { data: before } = await context.supabase
    .from('master_products')
    .select('base_unit, pack_qty')
    .eq('id', id.data)
    .eq('org_id', context.org.id)
    .maybeSingle();

  const { error } = await context.supabase
    .from('master_products')
    .update({
      name: values.name,
      normalized_name: normalizeProductName(values.name),
      internal_sku: values.internalSku,
      brand: values.brand,
      mpn: values.mpn,
      ean,
      category: values.category,
      base_unit: values.baseUnit,
      pack_qty: values.packQty === '' ? '1' : values.packQty,
      current_sale_price: values.currentSalePrice === '' ? null : values.currentSalePrice,
      sale_price_includes_vat: values.salePriceIncludesVat,
      vat_rate: values.vatRate === '' ? context.org.default_vat_rate : values.vatRate,
      min_margin_pct: values.minMarginPct === '' ? context.org.default_target_margin : values.minMarginPct,
      is_active: formData.get('isActive') === 'on',
    })
    .eq('id', id.data)
    .eq('org_id', context.org.id);

  if (error) {
    if (error.code === '23505') return { error: 'Proizvod sa tom internom šifrom ili EAN-om već postoji.' };
    return { error: `Izmjena nije spremljena: ${error.message}` };
  }

  await recordAudit(context.supabase, {
    orgId: context.org.id,
    actorId: context.user.id,
    action: 'product.updated',
    entityType: 'master_product',
    entityId: id.data,
  });

  let recomputeNote = '';
  const unitChanged = before && before.base_unit !== values.baseUnit;
  const packChanged = before && before.pack_qty !== (values.packQty === '' ? '1' : values.packQty);
  if (unitChanged || packChanged) {
    const result = await recomputeOffersForProduct(context, id.data);
    recomputeNote =
      result.updated > 0
        ? ` Ponovo je obračunato ${result.updated} ${result.updated === 1 ? 'ponuda' : 'ponuda'} dobavljača.`
        : '';
    if (result.warnings.length > 0) {
      return { message: `Izmjene su spremljene.${recomputeNote} ${result.warnings.join(' ')}` };
    }
  }

  revalidatePath('/proizvodi');
  revalidatePath('/poredjenje');
  revalidatePath('/marze');
  return { message: `Izmjene su spremljene.${recomputeNote}` };
}

export async function deleteProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireOwner();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const id = z.string().uuid().safeParse(formData.get('id'));
  if (!id.success) return { error: 'Neispravan proizvod.' };

  const { error } = await context.supabase
    .from('master_products')
    .delete()
    .eq('id', id.data)
    .eq('org_id', context.org.id);
  if (error) return { error: `Brisanje nije uspjelo: ${error.message}` };

  await recordAudit(context.supabase, {
    orgId: context.org.id,
    actorId: context.user.id,
    action: 'product.deleted',
    entityType: 'master_product',
    entityId: id.data,
  });

  revalidatePath('/proizvodi');
  revalidatePath('/poredjenje');
  return { message: 'Proizvod je obrisan.' };
}
