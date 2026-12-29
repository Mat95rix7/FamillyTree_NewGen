import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Variables d'environnement Supabase manquantes");
}

const PUBLIC_ROUTES = new Set([
  "/",
  "/unauthorized",
  "/auth/login",
  "/auth/register",
  "/not-found",
  "/manifest.webmanifest",
  "/offline.html",
]);

const ROLE_ROUTES: Record<string, string[]> = {
  admin: ["/"],
  user: ["/personnes", "/familles"],
};

function matches(pathname: string, bases: string[]): boolean {
  return bases.some(
    (base) => base === "/" || pathname === base || pathname.startsWith(`${base}/`)
  );
}

function redirectWithCookies(url: URL, supabaseResponse: NextResponse) {
  const response = NextResponse.redirect(url);

  for (const cookie of supabaseResponse.cookies.getAll()) {
    response.cookies.set(cookie);
  }

  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = supabaseResponse.headers.get(header);
    if (value) response.headers.set(header, value);
  }

  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Fast-path : routes publiques sans appel Auth/DB
  if (PUBLIC_ROUTES.has(pathname)) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        supabaseResponse = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          supabaseResponse.cookies.set(name, value, options);
        }
        if (headers) {
          for (const [key, value] of Object.entries(headers)) {
            supabaseResponse.headers.set(key, value);
          }
        }
      },
    },
  });

  // Ne rien exécuter entre createServerClient et getClaims().
  const { data, error } = await supabase.auth.getClaims();
  const userId = !error ? data?.claims?.sub : null;

  if (!userId) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("next", pathname); // optionnel, pratique pour l'UX
    return redirectWithCookies(loginUrl, supabaseResponse);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, isActive")
    .eq("id", userId)
    .maybeSingle(); // évite l'erreur PGRST116 si profil absent

  if (profileError) {
    console.error("Erreur profil:", profileError.message);
    return redirectWithCookies(new URL("/unauthorized", request.url), supabaseResponse);
  }

  const role = profile?.role;
  const allowedBases = role ? ROLE_ROUTES[role] : undefined;
  const allowed = profile?.isActive === true && allowedBases && matches(pathname, allowedBases);

  if (!allowed) {
    return redirectWithCookies(new URL("/unauthorized", request.url), supabaseResponse);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|txt|xml|webmanifest|html|woff2?)$).*)",
  ],
};