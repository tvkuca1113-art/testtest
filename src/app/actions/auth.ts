'use server';

/**
 * Authentication + onboarding server actions.
 * Every input is validated with Zod before it reaches Supabase.
 */
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createServerSupabase } from '@/server/supabase';
import { recordAnalytics } from '@/server/audit';
import { getSession } from '@/server/auth';

export interface ActionState {
  error?: string;
  message?: string;
}

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Unesite e-mail adresu.')
  .max(254, 'E-mail adresa je predugačka.')
  .email('E-mail adresa nije ispravna.');

const passwordSchema = z
  .string()
  .min(8, 'Lozinka mora imati najmanje 8 znakova.')
  .max(72, 'Lozinka može imati najviše 72 znaka.');

const signUpSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  fullName: z.string().trim().max(120, 'Ime je predugačko.').optional(),
});

const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Unesite lozinku.'),
  redirectTo: z.string().optional(),
});

/** Only same-origin paths may be used as a post-login redirect target. */
function safeRedirect(raw: string | undefined): string {
  if (!raw) return '/pregled';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/pregled';
  return raw;
}

export async function signUpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signUpSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    fullName: formData.get('fullName') || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Provjerite unesene podatke.' };
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.fullName ?? null } },
  });

  if (error) {
    // Supabase returns a generic message for an existing address on purpose;
    // do not add anything that would confirm whether an account exists.
    return { error: `Registracija nije uspjela: ${error.message}` };
  }

  await recordAnalytics(supabase, 'account_created', { userId: data.user?.id ?? null });

  // With email confirmation on, there is no session yet.
  if (!data.session) {
    return { message: 'Provjerite e-mail i potvrdite adresu, zatim se prijavite.' };
  }
  redirect('/dobrodosli');
}

export async function signInAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    redirectTo: formData.get('redirectTo') || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Provjerite unesene podatke.' };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: 'Pogrešna e-mail adresa ili lozinka.' };
  }

  redirect(safeRedirect(parsed.data.redirectTo));
}

export async function signOutAction(): Promise<void> {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/prijava');
}

const createOrgSchema = z.object({
  name: z.string().trim().min(2, 'Naziv mora imati najmanje 2 znaka.').max(120, 'Naziv je predugačak.'),
  baseCurrency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, 'Valuta mora biti troslovna oznaka, npr. BAM.'),
});

export async function createOrganizationAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) return { error: 'Sesija je istekla. Prijavite se ponovo.' };

  const parsed = createOrgSchema.safeParse({
    name: formData.get('name'),
    baseCurrency: formData.get('baseCurrency'),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Provjerite unesene podatke.' };
  }

  // The RPC creates the organisation, the owner membership and the default FX
  // rate in one transaction, and pins created_by to auth.uid() server-side.
  const { error } = await session.supabase.rpc('create_organization', {
    org_name: parsed.data.name,
    org_base_currency: parsed.data.baseCurrency,
  });

  if (error) {
    return { error: `Organizacija nije kreirana: ${error.message}` };
  }

  await recordAnalytics(session.supabase, 'organization_created', { userId: session.user.id });
  revalidatePath('/', 'layout');
  redirect('/pregled');
}
