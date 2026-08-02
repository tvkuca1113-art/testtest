/**
 * Server-side authorization.
 *
 * RULE: the organisation id is NEVER taken from the client. It is resolved from
 * the signed-in user's memberships on every request. A client that posts
 * `org_id=<someone else's>` gets the same answer as one that posts nothing.
 * RLS is the second line of defence, not the only one.
 */
import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createServerSupabase, type Db } from './supabase';
import { getPlan, type PlanLimits } from '@/lib/plans';
import type { MemberRole, OrganizationRow } from '@/lib/database.types';

export class AuthorizationError extends Error {
  constructor(
    message: string,
    readonly code: 'unauthenticated' | 'no_organization' | 'forbidden' = 'forbidden',
  ) {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export interface SessionContext {
  supabase: Db;
  user: User;
}

export interface OrgContext extends SessionContext {
  org: OrganizationRow;
  role: MemberRole;
  plan: PlanLimits;
  isOwner: boolean;
}

/**
 * The signed-in user, or a redirect to the login page.
 * `cache` de-duplicates the Supabase round-trip within one request.
 */
export const getSession = cache(async (): Promise<SessionContext | null> => {
  const supabase = await createServerSupabase();
  // getUser() re-validates the JWT with the auth server; getSession() would
  // trust a cookie the browser could have tampered with.
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { supabase, user: data.user };
});

export async function requireUser(): Promise<SessionContext> {
  const session = await getSession();
  if (!session) redirect('/prijava');
  return session;
}

/**
 * The user's organisation. One organisation per user in the MVP onboarding; if
 * somebody belongs to several, the earliest membership wins.
 */
export const getOrgContext = cache(async (): Promise<OrgContext | null> => {
  const session = await getSession();
  if (!session) return null;

  // Two plain queries rather than a PostgREST embed: the embed's return shape
  // varies with the generated relationship metadata, and this is one extra
  // round-trip on a request-cached path.
  const { data: membership, error: membershipError } = await session.supabase
    .from('memberships')
    .select('role, org_id')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (membershipError) {
    throw new Error(`Ne mogu učitati članstvo: ${membershipError.message}`);
  }
  if (!membership) return null;

  const { data: org, error: orgError } = await session.supabase
    .from('organizations')
    .select('*')
    .eq('id', membership.org_id)
    .maybeSingle();

  if (orgError) {
    throw new Error(`Ne mogu učitati organizaciju: ${orgError.message}`);
  }
  if (!org) return null;

  const role = membership.role;
  return {
    ...session,
    org,
    role,
    plan: getPlan(org.plan),
    isOwner: role === 'owner',
  };
});

/** Page-level guard: signed in AND has an organisation. */
export async function requireOrg(): Promise<OrgContext> {
  const session = await getSession();
  if (!session) redirect('/prijava');
  const context = await getOrgContext();
  if (!context) redirect('/dobrodosli');
  return context;
}

/** Action-level guard for owner-only operations. Throws instead of redirecting. */
export async function requireOwner(): Promise<OrgContext> {
  const context = await getOrgContext();
  if (!context) {
    throw new AuthorizationError('Nemate organizaciju.', 'no_organization');
  }
  if (!context.isOwner) {
    throw new AuthorizationError('Ovu radnju može izvršiti samo vlasnik organizacije.', 'forbidden');
  }
  return context;
}

/** Action-level guard for anything a member may do. Throws instead of redirecting. */
export async function requireMember(): Promise<OrgContext> {
  const context = await getOrgContext();
  if (!context) {
    throw new AuthorizationError('Nemate organizaciju.', 'no_organization');
  }
  return context;
}
