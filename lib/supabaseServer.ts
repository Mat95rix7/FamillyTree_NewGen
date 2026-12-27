// lib/supabaseServer.ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Variables d'environnement Supabase manquantes");
}

/**
 * Client Supabase côté serveur (Route Handlers, Server Actions, Server Components).
 * La session est lue et écrite dans les cookies de la requête via @supabase/ssr.
 */
export async function getSupabaseServer() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl!, supabaseAnonKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // setAll est appelé depuis un Server Component (cookies en lecture seule).
          // Le proxy se charge de rafraîchir la session dans ce cas.
        }
      },
    },
  });
}
