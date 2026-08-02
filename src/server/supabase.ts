/**
 * Supabase clients.
 *
 *  - `createServerSupabase()`  — request-scoped, carries the user's session
 *    cookie, so every query is subject to RLS. This is what pages and server
 *    actions use.
 *  - `createServiceSupabase()` — service role, BYPASSES RLS. Used only by the
 *    seed script and cross-organisation analytics. Never reachable from a
 *    request handler.
 */
import 'server-only';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';

export type Db = SupabaseClient<Database>;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Nedostaje varijabla okruženja ${name}. Provjerite .env.local (vidi .env.example).`,
    );
  }
  return value;
}

/** Request-scoped client. RLS applies. */
export async function createServerSupabase(): Promise<Db> {
  const cookieStore = await cookies();
  return createServerClient<Database>(
    requireEnv('NEXT_PUBLIC_SUPABASE_URL'),
    requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Called from a Server Component, where cookies are read-only.
            // Session refresh is handled by the middleware instead.
          }
        },
      },
    },
  );
}

/**
 * Service-role client. Bypasses every RLS policy — treat it as root.
 * Only for scripts and the founder's own analytics rollup.
 */
export function createServiceSupabase(): Db {
  return createClient<Database>(requireEnv('NEXT_PUBLIC_SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
