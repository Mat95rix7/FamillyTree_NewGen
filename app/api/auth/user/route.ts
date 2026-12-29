import { NextResponse, type NextRequest } from "next/server";
import { authPort, profileRepo } from "@/infrastructure";
import { jsonError } from "@/lib/apiHelpers";

export async function GET(request: NextRequest) {
  try {
    const identity = await authPort.resolveIdentity(request);
    if (!identity) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    let profile: {
      role: "admin" | "user";
      username: string | null;
      isActive: boolean;
    } | null = null;

    try {
      const found = await profileRepo.findById(identity.id);
      if (found) {
        profile = {
          role: found.role,
          username: found.username ?? null,
          isActive: found.isActive,
        };
      }
    } catch (profileError) {
      console.error("Erreur récupération profil:", profileError);
    }

    return NextResponse.json({
      user: { id: identity.id, email: identity.email },
      profile,
    });
  } catch (error) {
    console.error("Erreur GET /api/auth/user:", error);
    return jsonError(error);
  }
}