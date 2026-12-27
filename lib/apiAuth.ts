import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getSupabaseServer } from "@/lib/supabaseServer";

export interface AuthUser {
  id: string;
  email: string | null;
  role: "admin" | "user";
  isActive: boolean;
}

/**
 * Résout l'utilisateur à partir du header `Authorization: Bearer` (envoyé par
 * apiFetch) ou, à défaut, des cookies de session Supabase.
 */
async function resolveUserId(request?: Request): Promise<string | null> {
  const header = request?.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    const token = header.slice(7).trim();
    if (token) {
      const { data, error } = await supabaseAdmin.auth.getUser(token);
      if (!error && data.user) return data.user.id;
    }
  }

  try {
    const supabase = await getSupabaseServer();
    const { data, error } = await supabase.auth.getUser();
    if (!error && data.user) return data.user.id;
  } catch (error) {
    console.error("Erreur d'authentification par cookie:", error);
  }

  return null;
}

export async function getAuthUser(request?: Request): Promise<AuthUser | null> {
  const userId = await resolveUserId(request);
  if (!userId) return null;

  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .select("email, role, isActive")
    .eq("id", userId)
    .single();

  if (error || !profile) return null;

  return {
    id: userId,
    email: typeof profile.email === "string" ? profile.email : null,
    role: profile.role === "admin" ? "admin" : "user",
    isActive: profile.isActive === true,
  };
}

export function unauthorized(
  message = "Authentification requise"
): NextResponse {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbidden(message = "Accès non autorisé"): NextResponse {
  return NextResponse.json({ error: message }, { status: 403 });
}

/** Exige un utilisateur connecté et actif. */
export async function requireActiveUser(
  request?: Request
): Promise<AuthUser | NextResponse> {
  const user = await getAuthUser(request);
  if (!user) return unauthorized();
  if (!user.isActive) return forbidden("Compte désactivé");
  return user;
}

/** Exige un administrateur connecté et actif. */
export async function requireAdmin(
  request?: Request
): Promise<AuthUser | NextResponse> {
  const auth = await requireActiveUser(request);
  if (auth instanceof NextResponse) return auth;
  if (auth.role !== "admin") {
    return forbidden("Accès réservé aux administrateurs");
  }
  return auth;
}
