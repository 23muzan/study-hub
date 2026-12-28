import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/review-failures"];
const AUTH_ROUTES = ["/login", "/register"];

/**
 * Middleware SSR de StudyHub (Edge Runtime compatible).
 * - Refresca la sesión de Supabase leyendo/escribiendo cookies reales.
 * - Protege /dashboard y /review-failures redirigiendo a /login si no hay sesión.
 * - Si ya hay sesión, evita mostrar /login y /register y redirige a /dashboard.
 */
export async function middleware(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
        Object.entries(headers).forEach(([key, value]) =>
          supabaseResponse.headers.set(key, value)
        );
      },
    },
  });

  // getUser() valida el token contra Supabase Auth y refresca la sesión si hace falta.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  const copyCookies = (target: NextResponse) => {
    supabaseResponse.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
    return target;
  };

  if (isProtected && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("redirectTo", `${pathname}${search}`);
    return copyCookies(NextResponse.redirect(url));
  }

  if (user && AUTH_ROUTES.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return copyCookies(NextResponse.redirect(url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/dashboard/:path*", "/review-failures/:path*", "/login", "/register"],
};
