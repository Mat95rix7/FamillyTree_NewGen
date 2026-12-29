import { connection, NextResponse } from "next/server";
import { requireAdmin } from "@/application/authService";
import { getAdminStats } from "@/application/adminStatsService";
import { handleRouteError } from "@/lib/apiHelpers";

export async function GET() {
  await connection();

  try {
    await requireAdmin();
    const stats = await getAdminStats();
    return NextResponse.json(stats);
  } catch (error) {
    return handleRouteError("Erreur GET /api/admin/stats:", error);
  }
}
