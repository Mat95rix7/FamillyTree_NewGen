import { connection, NextResponse, type NextRequest } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { authPort, profileRepo } from "@/infrastructure";
import { jsonError } from "@/lib/apiHelpers";

export async function GET(request: NextRequest) {
  // Hors du try : interrompt le prérendu avant la lecture des headers
  await connection();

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
      unstable_rethrow(profileError);
      console.error("Erreur récupération profil:", profileError);
    }

    return NextResponse.json({
      user: { id: identity.id, email: identity.email },
      profile,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("Erreur GET /api/auth/user:", error);
    return jsonError(error);
  }
}