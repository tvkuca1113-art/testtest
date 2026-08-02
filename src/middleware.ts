/**
 * Session refresh + route protection.
 *
 * Server Components cannot write cookies, so the Supabase session is refreshed
 * here, in middleware, where they can. It also short-circuits unauthenticated
 * requests to application routes before any data fetching happens.
 */
import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/** Routes reachable without a session. Everything else requires one. */
const PUBLIC_PATHS = ['/prijava', '/registracija', '/privatnost', '/uslovi'];

function isPublic(pathname: string): boolean {
  if (pathname === '/') return true;
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    // Without configuration there is no session to refresh. Pages surface a
    // readable setup error rather than the middleware failing opaquely.
    return response;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // Refreshes an expiring token and writes the new cookie onto `response`.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  if (!user && !isPublic(pathname)) {
    // API routes are called with fetch() and must answer in JSON. Redirecting
    // them to the HTML login page would surface as an unhelpful parse error
    // when a session expires mid-import.
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'Sesija je istekla. Prijavite se ponovo.', code: 'session_expired' },
        { status: 401 },
      );
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/prijava';
    loginUrl.searchParams.set('nastavi', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && (pathname === '/prijava' || pathname === '/registracija')) {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = '/pregled';
    homeUrl.search = '';
    return NextResponse.redirect(homeUrl);
  }

  return response;
}

export const config = {
  matcher: [
    // Everything except static assets and image optimisation.
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
