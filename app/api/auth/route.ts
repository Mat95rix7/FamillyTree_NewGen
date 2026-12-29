import { NextResponse, type NextRequest } from "next/server";
import { authPort } from "@/infrastructure";
import { HttpError, jsonError } from "@/lib/apiHelpers";

interface AuthBody {
  action?: string;
  email?: string;
  password?: string;
  username?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AuthBody | null;
    const { action, email, password, username } = body ?? {};

    if (!action) {
      throw new HttpError(400, "Action is required");
    }

    if (action === "login") {
      if (!email || !password) {
        throw new HttpError(400, "Email et mot de passe requis");
      }

      const user = await authPort.signInWithPassword(email, password);
      return NextResponse.json({ success: true, user });
    }

    if (action === "register") {
      if (!email || !password || !username) {
        throw new HttpError(
          400,
          "Email, mot de passe et nom d'utilisateur requis"
        );
      }

      const result = await authPort.signUp(email, password, username);
      return NextResponse.json({
        success: true,
        needsEmailConfirmation: result.needsEmailConfirmation,
      });
    }

    if (action === "logout") {
      await authPort.signOut();
      return NextResponse.json({ success: true });
    }

    throw new HttpError(400, "Invalid action");
  } catch (error) {
    console.error("Erreur POST /api/auth:", error);
    return jsonError(error);
  }
}