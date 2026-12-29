import { NextResponse, type NextRequest } from "next/server";
import {
  loginWithEmail,
  logoutSession,
  registerWithEmail,
} from "@/application/authService";
import { handleRouteError, HttpError } from "@/lib/apiHelpers";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

interface AuthBody {
  action?: string;
  email?: string;
  password?: string;
  username?: string;
}

const AUTH_RATE_LIMIT = { limit: 10, windowMs: 5 * 60 * 1000 };

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as AuthBody | null;
    const { action, email = "", password = "", username = "" } = body ?? {};

    if (!action) {
      throw new HttpError(400, "Action requise");
    }

    if (action === "login" || action === "register") {
      const ip = getClientIp(request.headers);
      const rate = checkRateLimit(`${action}:${ip}`, AUTH_RATE_LIMIT);
      if (!rate.allowed) {
        return NextResponse.json(
          { error: "Trop de tentatives. Veuillez réessayer plus tard." },
          {
            status: 429,
            headers: { "Retry-After": String(rate.retryAfterSeconds) },
          }
        );
      }
    }

    if (action === "login") {
      const result = await loginWithEmail(email, password);
      return NextResponse.json(result);
    }

    if (action === "register") {
      const result = await registerWithEmail(email, password, username);
      return NextResponse.json(result);
    }

    if (action === "logout") {
      const result = await logoutSession();
      return NextResponse.json(result);
    }

    throw new HttpError(400, "Action invalide");
  } catch (error) {
    return handleRouteError("Erreur POST /api/auth:", error);
  }
}
