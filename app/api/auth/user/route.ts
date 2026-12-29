import { connection, NextResponse } from "next/server";
import { getAuthUser } from "@/application/authService";
import { handleRouteError } from "@/lib/apiHelpers";

export async function GET() {
  // Hors du try : interrompt le prérendu avant la lecture des headers
  await connection();

  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({
      user: { id: user.id, email: user.email },
      profile: {
        role: user.role,
        username: user.username,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    return handleRouteError("Erreur GET /api/auth/user:", error);
  }
}
