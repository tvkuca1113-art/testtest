'use server';

/** Organisation settings, exchange rates, members, imports, and deletion. */
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { AuthorizationError, requireMember, requireOwner } from '@/server/auth';
import { recordAudit } from '@/server/audit';
import { isKnownCurrency, normalizeCurrency } from '@/lib/import/rows';

export interface FormState {
  error?: string;
  message?: string;
}

const percent = (label: string, max = 100) =>
  z
    .string()
    .trim()
    .transform((value) => value.replace(',', '.'))
    .refine((value) => !Number.isNaN(Number(value)), `${label} mora biti broj.`)
    .refine((value) => Number(value) >= 0 && Number(value) <= max, `${label} mora biti između 0 i ${max}.`);

const settingsSchema = z
  .object({
    name: z.string().trim().min(2, 'Naziv mora imati najmanje 2 znaka.').max(120),
    defaultVatRate: percent('Stopa PDV-a'),
    defaultTargetMargin: percent('Ciljana marža', 99.99),
    costIncreasePct: percent('Prag poskupljenja', 1000),
    costDecreasePct: percent('Prag pojeftinjenja', 1000),
    unusualChangePct: percent('Prag neuobičajene promjene', 10_000),
    staleDays: z
      .string()
      .trim()
      .refine((v) => Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= 3650, 'Broj dana mora biti 1–3650.'),
    autoAccept: z
      .string()
      .trim()
      .transform((v) => v.replace(',', '.'))
      .refine((v) => Number(v) >= 0.5 && Number(v) <= 1, 'Prag automatskog povezivanja mora biti 0,5–1.'),
    reviewThreshold: z
      .string()
      .trim()
      .transform((v) => v.replace(',', '.'))
      .refine((v) => Number(v) >= 0 && Number(v) <= 1, 'Prag za pregled mora biti 0–1.'),
    aiEnabled: z.union([z.literal('on'), z.literal(''), z.undefined()]).transform((v) => v === 'on'),
  })
  .refine((value) => Number(value.reviewThreshold) < Number(value.autoAccept), {
    message: 'Prag za pregled mora biti manji od praga automatskog povezivanja.',
    path: ['reviewThreshold'],
  });

export async function updateSettingsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireOwner();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const parsed = settingsSchema.safeParse({
    name: formData.get('name'),
    defaultVatRate: formData.get('defaultVatRate') ?? '17',
    defaultTargetMargin: formData.get('defaultTargetMargin') ?? '20',
    costIncreasePct: formData.get('costIncreasePct') ?? '5',
    costDecreasePct: formData.get('costDecreasePct') ?? '5',
    unusualChangePct: formData.get('unusualChangePct') ?? '40',
    staleDays: formData.get('staleDays') ?? '45',
    autoAccept: formData.get('autoAccept') ?? '0.92',
    reviewThreshold: formData.get('reviewThreshold') ?? '0.55',
    aiEnabled: formData.get('aiEnabled') ?? '',
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Provjerite podatke.' };
  const values = parsed.data;

  const { error } = await context.supabase
    .from('organizations')
    .update({
      name: values.name,
      default_vat_rate: values.defaultVatRate,
      default_target_margin: values.defaultTargetMargin,
      cost_increase_pct: values.costIncreasePct,
      cost_decrease_pct: values.costDecreasePct,
      unusual_change_pct: values.unusualChangePct,
      stale_price_list_days: Number(values.staleDays),
      auto_accept_threshold: values.autoAccept,
      review_threshold: values.reviewThreshold,
      ai_matching_enabled: values.aiEnabled,
    })
    .eq('id', context.org.id);
  if (error) return { error: `Postavke nisu spremljene: ${error.message}` };

  await recordAudit(context.supabase, {
    orgId: context.org.id,
    actorId: context.user.id,
    action: 'settings.updated',
    entityType: 'organization',
    entityId: context.org.id,
    metadata: { ai_matching_enabled: values.aiEnabled },
  });

  revalidatePath('/postavke', 'layout');
  return { message: 'Postavke su spremljene.' };
}

export async function upsertExchangeRateAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireOwner();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const currency = normalizeCurrency(String(formData.get('currency') ?? '').trim(), '');
  if (!/^[A-Z]{3}$/.test(currency) || !isKnownCurrency(currency)) {
    return { error: 'Valuta nije podržana.' };
  }
  if (currency === context.org.base_currency) {
    return { error: 'Osnovna valuta ne treba kurs.' };
  }

  const rateRaw = String(formData.get('rate') ?? '').trim().replace(',', '.');
  const rate = Number(rateRaw);
  if (!Number.isFinite(rate) || rate <= 0) return { error: 'Kurs mora biti broj veći od 0.' };

  const { error } = await context.supabase.from('exchange_rates').upsert(
    {
      org_id: context.org.id,
      currency,
      rate: rateRaw,
      valid_from: new Date().toISOString().slice(0, 10),
    },
    { onConflict: 'org_id,currency,valid_from' },
  );
  if (error) return { error: `Kurs nije spremljen: ${error.message}` };

  await recordAudit(context.supabase, {
    orgId: context.org.id,
    actorId: context.user.id,
    action: 'exchange_rate.updated',
    entityType: 'exchange_rate',
    entityId: currency,
    metadata: { currency },
  });

  revalidatePath('/postavke');
  return { message: `Kurs za ${currency} je spremljen.` };
}

export async function addMemberAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireOwner();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const parsed = z
    .object({ email: z.string().trim().email('E-mail nije ispravan.'), role: z.enum(['owner', 'member']) })
    .safeParse({ email: formData.get('email'), role: formData.get('role') ?? 'member' });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Provjerite podatke.' };

  const { data: usage } = await context.supabase.rpc('org_usage', { target_org: context.org.id });
  if ((usage?.[0]?.members ?? 0) >= context.plan.maxMembers) {
    return { error: `Paket "${context.plan.name}" dozvoljava ${context.plan.maxMembers} korisnika.` };
  }

  // The person must already have a CjenikSync account; the MVP does not send
  // invitation emails (see docs/LIMITATIONS.md).
  const { data: profile } = await context.supabase
    .from('profiles')
    .select('id')
    .eq('email', parsed.data.email)
    .maybeSingle();
  if (!profile) {
    return {
      error: 'Nema računa sa tom e-mail adresom. Neka osoba prvo otvori račun na /registracija, pa je zatim dodajte.',
    };
  }

  const { error } = await context.supabase.from('memberships').insert({
    org_id: context.org.id,
    user_id: profile.id,
    role: parsed.data.role,
  });
  if (error) {
    if (error.code === '23505') return { error: 'Ta osoba je već član organizacije.' };
    return { error: `Korisnik nije dodan: ${error.message}` };
  }

  await recordAudit(context.supabase, {
    orgId: context.org.id,
    actorId: context.user.id,
    action: 'member.added',
    entityType: 'membership',
    entityId: profile.id,
    metadata: { role: parsed.data.role },
  });

  revalidatePath('/postavke');
  return { message: 'Korisnik je dodan.' };
}

export async function removeMemberAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireOwner();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const userId = z.string().uuid().safeParse(formData.get('userId'));
  if (!userId.success) return { error: 'Neispravan korisnik.' };

  const { error } = await context.supabase
    .from('memberships')
    .delete()
    .eq('org_id', context.org.id)
    .eq('user_id', userId.data);
  if (error) {
    // The database trigger refuses to remove the last owner.
    return { error: `Korisnik nije uklonjen: ${error.message}` };
  }

  await recordAudit(context.supabase, {
    orgId: context.org.id,
    actorId: context.user.id,
    action: 'member.removed',
    entityType: 'membership',
    entityId: userId.data,
  });

  revalidatePath('/postavke');
  return { message: 'Korisnik je uklonjen.' };
}

export async function deleteImportAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireOwner();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const id = z.string().uuid().safeParse(formData.get('id'));
  if (!id.success) return { error: 'Neispravan uvoz.' };

  const { error } = await context.supabase
    .from('imports')
    .delete()
    .eq('id', id.data)
    .eq('org_id', context.org.id);
  if (error) return { error: `Uvoz nije obrisan: ${error.message}` };

  // Deleting an import cascades its price snapshots away, which can leave a
  // supplier product with no current offer. Re-point `is_current` at whatever
  // remains so the comparison table stays consistent.
  const { error: refreshError } = await context.supabase.rpc('refresh_current_offers', {
    target_org: context.org.id,
  });
  if (refreshError) {
    return { error: `Uvoz je obrisan, ali osvježavanje cijena nije uspjelo: ${refreshError.message}` };
  }

  await recordAudit(context.supabase, {
    orgId: context.org.id,
    actorId: context.user.id,
    action: 'import.deleted',
    entityType: 'import',
    entityId: id.data,
  });

  revalidatePath('/uvoz');
  revalidatePath('/poredjenje');
  revalidatePath('/pregled');
  return { message: 'Uvoz i pripadajuće cijene su obrisani.' };
}

export async function deleteOrganizationAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let context;
  try {
    context = await requireOwner();
  } catch (error) {
    return { error: error instanceof AuthorizationError ? error.message : 'Nemate ovlaštenje.' };
  }

  const typed = String(formData.get('confirmName') ?? '').trim();
  if (typed !== context.org.name) {
    return { error: 'Za potvrdu upišite tačan naziv organizacije.' };
  }

  const { error } = await context.supabase.rpc('delete_organization', { target_org: context.org.id });
  if (error) return { error: `Brisanje nije uspjelo: ${error.message}` };

  revalidatePath('/', 'layout');
  redirect('/dobrodosli');
}

export async function markComparisonViewedAction(): Promise<void> {
  try {
    const context = await requireMember();
    const { recordAnalytics } = await import('@/server/audit');
    await recordAnalytics(context.supabase, 'comparison_viewed', {
      orgId: context.org.id,
      userId: context.user.id,
    });
  } catch {
    // Analytics must never break a page render.
  }
}
