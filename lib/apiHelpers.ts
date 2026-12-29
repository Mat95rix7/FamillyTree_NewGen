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
  const digest = (error as { digest?: unknown }).digest;
  if (typeof digest !== "string") return false;
  return (
    digest.startsWith("NEXT_REDIRECT") ||
    digest.startsWith("NEXT_NOT_FOUND") ||
    digest.startsWith("NEXT_HTTP_ERROR_FALLBACK") ||
    digest === "NEXT_PRERENDER_INTERRUPTED"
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
  return NextResponse.json(
    { error: getErrorMessage(error) },
    { status: getErrorStatus(error, status) }
  );
}