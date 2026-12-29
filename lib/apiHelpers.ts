import { unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";

/** Erreur HTTP portant un code de statut (utilisable dans les services et routes). */
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}


export function isNextInternalError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;

  const candidate = error as {
    digest?: unknown;
    message?: unknown;
  };

  const digest =
    typeof candidate.digest === "string" ? candidate.digest : "";

  const message =
    typeof candidate.message === "string" ? candidate.message : "";

  return (
    digest.startsWith("NEXT_REDIRECT") ||
    digest.startsWith("NEXT_NOT_FOUND") ||
    digest.startsWith("NEXT_HTTP_ERROR_FALLBACK") ||
    digest === "NEXT_PRERENDER_INTERRUPTED" ||
    digest === "HANGING_PROMISE_REJECTION" ||
    message.includes("NEXT_PRERENDER_INTERRUPTED") ||
    message.includes("During prerendering")
  );
}


export function getErrorMessage(
  error: unknown,
  fallback = "Une erreur est survenue"
): string {
  if (typeof error === "string" && error.trim()) return error;
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return fallback;
}

function getErrorStatus(error: unknown, fallback: number): number {
  if (
    error &&
    typeof error === "object" &&
    "status" in error &&
    typeof (error as { status?: unknown }).status === "number"
  ) {
    const status = (error as { status: number }).status;
    if (status >= 400 && status < 600) return status;
  }
  return fallback;
}

export function jsonError(error: unknown, status = 500): NextResponse {
  if (isNextInternalError(error)) {
    throw error;
  }
  // Seules les erreurs métier explicites exposent leur message.
  // Les erreurs internes (Supabase, ImageKit, réseau…) ne doivent pas fuiter.
  if (error instanceof HttpError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status }
    );
  }
  const isClientError =
    error !== null &&
    typeof error === "object" &&
    "status" in error &&
    typeof (error as { status?: unknown }).status === "number" &&
    (error as { status: number }).status >= 400 &&
    (error as { status: number }).status < 500;
  if (isClientError) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Requête invalide") },
      { status: getErrorStatus(error, 400) }
    );
  }
  return NextResponse.json(
    { error: "Une erreur interne est survenue. Veuillez réessayer." },
    { status }
  );
}

/**
 * Gère une erreur dans un Route Handler :
 * - laisse passer les erreurs internes Next.js (redirect, notFound, prerender) ;
 * - ne journalise que les erreurs inattendues (pas les `HttpError` métier) ;
 * - renvoie une réponse JSON sans fuite d'information.
 */
export function handleRouteError(
  context: string,
  error: unknown
): NextResponse {
  unstable_rethrow(error);
  if (!(error instanceof HttpError)) {
    console.error(context, error);
  }
  return jsonError(error);
}