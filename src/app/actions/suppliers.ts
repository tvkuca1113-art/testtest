'use server';

/** Supplier CRUD. Owner-only, per the permission model. */
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { allUnitCodes } from '@/lib/units';
import { checkLimit } from '@/lib/plans';
import { AuthorizationError, requireOwner } from '@/server/auth';
import { recordAnalytics, recordAudit } from '@/server/audit';

export interface FormState {
  error?: string;
  message?: string;
}

const decimalString = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .default('0')
    .transform((value) => value.replace(',', '.'))
    .refine((value) => value === '' || !Number.isNaN(Number(value)), `${label} mora biti broj.`)
    .transform((value) => (value === '' ? '0' : value))
    .refine((value) => Number(value) >= min && Number(value) <= max, `${label} mora biti između ${min} i ${max}.`);

const supplierSchema = z.object({
  name: z.string().trim().min(1, 'Naziv je obavezan.').max(160, 'Naziv je predugačak.'),
  contactEmail: z
    .string()
    .trim()
    .max(254)
    .optional()
    .transform((value) => (value === '' ? null : (value ?? null)))
    .refine((value) => value === null || z.string().email().safeParse(value).success, 'E-mail nije ispravan.'),
  contactPhone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((value) => (value === '' ? null : (value ?? null))),
  notes: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((value) => (value === '' ? null : (value ?? null))),
  defaultCurrency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, 'Valuta mora biti troslovna oznaka.'),
  defaultUnit: z.string().trim().refine((value) => allUnitCodes().includes(value), 'Nepoznata jedinica mjere.'),
  defaultVatRate: decimalString('Stopa PDV-a', 0, 100),
  pricesIncludeVat: z.union([z.literal('on'), z.literal(''), z.undefined()]).transform((v) => v === 'on'),
  defaultDiscountPct: decimalString('Rabat', 0, 99.99),
  additionalCostPct: decimalString('Dodatni trošak (%)', 0, 1000),
  additionalCostAbs: decimalString('Dodatni trošak (fiksno)', 0, 1_000_000),
  stripPrefixes: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((value) =>
      (value ?? '')
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
        .slice(0, 20),
    ),
});

function readSupplierForm(formData: FormData) {
  return supplierSchema.safeParse({
    name: formData.get('name'),
    contactEmail: formData.get('contactEmail') ?? '',
    contactPhone: formData.get('contactPhone') ?? '',
    notes: formData.get('notes') ?? '',
    defaultCurrency: formData.get('defaultCurrency'),
    defaultUnit: formData.get('defaultUnit'),
    defaultVatRate: formData.get('defaultVatRate') ?? '17',
    pricesIncludeVat: formData.get('pricesIncludeVat') ?? '',
    defaultDiscountPct: formData.get('defaultDiscountPct') ?? '0',
    additionalCostPct: formData.get('additionalCostPct') ?? '0',
    additionalCostAbs: formData.get('additionalCostAbs') ?? '0',
    stripPrefixes: formData.get('stripPrefixes') ?? '',
  });
}

export async function createSupplierAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireOwner();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const parsed = readSupplierForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Provjerite unesene podatke.' };
  }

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
    'suppliers',
  );
  if (!limit.allowed) return { error: limit.message };

  const values = parsed.data;
  const { data, error } = await context.supabase
    .from('suppliers')
    .insert({
      org_id: context.org.id,
      name: values.name,
      contact_email: values.contactEmail,
      contact_phone: values.contactPhone,
      notes: values.notes,
      default_currency: values.defaultCurrency,
      default_unit: values.defaultUnit,
      default_vat_rate: values.defaultVatRate,
      prices_include_vat: values.pricesIncludeVat,
      default_discount_pct: values.defaultDiscountPct,
      additional_cost_pct: values.additionalCostPct,
      additional_cost_abs: values.additionalCostAbs,
      strip_prefixes: values.stripPrefixes,
    })
    .select('id')
    .single();

  if (error) {
    if (error.code === '23505') return { error: 'Dobavljač sa tim nazivom već postoji.' };
    return { error: `Dobavljač nije spremljen: ${error.message}` };
  }

  await recordAudit(context.supabase, {
    orgId: context.org.id,
    actorId: context.user.id,
    action: 'supplier.created',
    entityType: 'supplier',
    entityId: data.id,
  });
  await recordAnalytics(context.supabase, 'supplier_added', { orgId: context.org.id, userId: context.user.id });

  revalidatePath('/dobavljaci');
  revalidatePath('/pregled');
  return { message: 'Dobavljač je dodan.' };
}

export async function updateSupplierAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireOwner();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const id = z.string().uuid().safeParse(formData.get('id'));
  if (!id.success) return { error: 'Neispravan dobavljač.' };

  const parsed = readSupplierForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Provjerite unesene podatke.' };
  }
  const values = parsed.data;
  const isActive = formData.get('isActive') === 'on';

  const { error } = await context.supabase
    .from('suppliers')
    .update({
      name: values.name,
      contact_email: values.contactEmail,
      contact_phone: values.contactPhone,
      notes: values.notes,
      default_currency: values.defaultCurrency,
      default_unit: values.defaultUnit,
      default_vat_rate: values.defaultVatRate,
      prices_include_vat: values.pricesIncludeVat,
      default_discount_pct: values.defaultDiscountPct,
      additional_cost_pct: values.additionalCostPct,
      additional_cost_abs: values.additionalCostAbs,
      strip_prefixes: values.stripPrefixes,
      is_active: isActive,
    })
    // org_id is redundant with RLS but makes the intent explicit and survives a
    // future policy change.
    .eq('id', id.data)
    .eq('org_id', context.org.id);

  if (error) {
    if (error.code === '23505') return { error: 'Dobavljač sa tim nazivom već postoji.' };
    return { error: `Izmjena nije spremljena: ${error.message}` };
  }

  await recordAudit(context.supabase, {
    orgId: context.org.id,
    actorId: context.user.id,
    action: 'supplier.updated',
    entityType: 'supplier',
    entityId: id.data,
  });

  revalidatePath('/dobavljaci');
  return { message: 'Izmjene su spremljene.' };
}

export async function deleteSupplierAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireOwner();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const id = z.string().uuid().safeParse(formData.get('id'));
  if (!id.success) return { error: 'Neispravan dobavljač.' };

  // Typing the supplier's name is the confirmation step for a cascading delete.
  const { data: supplier } = await context.supabase
    .from('suppliers')
    .select('name')
    .eq('id', id.data)
    .eq('org_id', context.org.id)
    .maybeSingle();
  if (!supplier) return { error: 'Dobavljač nije pronađen.' };

  const typed = String(formData.get('confirmName') ?? '').trim();
  if (typed !== supplier.name) {
    return { error: 'Za potvrdu upišite tačan naziv dobavljača.' };
  }

  const { error } = await context.supabase
    .from('suppliers')
    .delete()
    .eq('id', id.data)
    .eq('org_id', context.org.id);
  if (error) return { error: `Brisanje nije uspjelo: ${error.message}` };

  await recordAudit(context.supabase, {
    orgId: context.org.id,
    actorId: context.user.id,
    action: 'supplier.deleted',
    entityType: 'supplier',
    entityId: id.data,
  });

  revalidatePath('/dobavljaci');
  revalidatePath('/pregled');
  revalidatePath('/poredjenje');
  return { message: 'Dobavljač je obrisan.' };
}
