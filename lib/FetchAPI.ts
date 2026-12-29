export type AccessTokenProvider = () => Promise<string | null>;

let tokenProvider: AccessTokenProvider | null = null;

/** À appeler une fois au démarrage (ex. dans AuthContext) pour brancher le provider auth. */
export function setAccessTokenProvider(provider: AccessTokenProvider | null) {
  tokenProvider = provider;
}

export async function apiFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  const headers = new Headers(options.headers);
  if (!headers.has("Authorization") && tokenProvider) {
    const token = await tokenProvider();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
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