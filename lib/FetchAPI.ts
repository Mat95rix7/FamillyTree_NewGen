import { supabase } from "@/lib/supabaseClient";

export async function apiFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  // Récupérer le token Supabase à la volée
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers = new Headers(options.headers);
  if (session?.access_token) {
    headers.set("Authorization", `Bearer ${session.access_token}`);
  }

  return fetch(`/api${cleanPath}`, { ...options, headers });
}

/** Lit le message d'erreur renvoyé par une route API, avec un fallback. */
export async function readApiError(
  response: Response,
  fallback?: string
): Promise<string> {
  const defaultMessage = fallback ?? `Erreur ${response.status}`;
  try {
    const body: unknown = await response.json();
    if (body && typeof body === "object" && "error" in body) {
      const message = (body as { error?: unknown }).error;
      if (typeof message === "string" && message.trim()) return message;
    }
  } catch {
    // corps non JSON : on garde le message par défaut
  }
  return defaultMessage;
}

const DEFAULT_PHOTO_URL = "/default.png";

export function getPhotoUrl(photoUrl?: string | null): string {
  return photoUrl || DEFAULT_PHOTO_URL;
}
