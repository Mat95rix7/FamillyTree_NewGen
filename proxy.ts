import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const PUBLIC_ROUTES = [
  "/",
  "/unauthorized",
  "/auth/login",
  "/auth/register",
  "/not-found",
  "/manifest.webmanifest",
  "/offline.html",
];

// Tout rôle absent de cette liste est refusé
const ROLE_ROUTES: Record<string, string[]> = {
  admin: ["/"], // accès à tout
  user: ["/personnes", "/familles"],
};

const matches = (pathname: string, base: string) =>
  base === "/" || pathname === base || pathname.startsWith(`${base}/`);

function redirectWithCookies(url: URL, supabaseResponse: NextResponse) {
  const response = NextResponse.redirect(url);

  supabaseResponse.cookies.getAll().forEach((cookie) => {
    response.cookies.set(cookie);
  });

  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = supabaseResponse.headers.get(header);
    if (value) response.headers.set(header, value);
  }

  return response;
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl!, supabaseAnonKey!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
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

  // Ne rien exécuter entre createServerClient et getClaims().
  // getClaims() vérifie le JWT et rafraîchit la session si besoin.
  const { data, error } = await supabase.auth.getClaims();
  const userId = !error ? data?.claims?.sub : null;

  const { pathname } = request.nextUrl;

  if (PUBLIC_ROUTES.includes(pathname)) {
    return supabaseResponse;
  }

  if (!userId) {
    return redirectWithCookies(
      new URL("/auth/login", request.url),
      supabaseResponse
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, isActive")
    .eq("id", userId)
    .single();

  if (profileError) {
    console.error("Erreur profil:", profileError.message);
  }

  const allowed =
    profile?.isActive === true &&
    (ROLE_ROUTES[profile.role] ?? []).some((base) => matches(pathname, base));

  if (!allowed) {
    return redirectWithCookies(
      new URL("/unauthorized", request.url),
      supabaseResponse
    );
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|txt|xml|webmanifest|html|woff2?)$).*)",
  ],
};