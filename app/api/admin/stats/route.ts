import { connection, NextResponse, type NextRequest } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { requireAdmin } from "@/application/authService";
import { adminStatsRepo } from "@/infrastructure";
import { jsonError } from "@/lib/apiHelpers";

export async function GET(request: NextRequest) {
  await connection();

  try {
    await requireAdmin(request);
    const stats = await adminStatsRepo.getStats();
    return NextResponse.json(stats);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Erreur /api/admin/stats:", error);
    return jsonError(error);
  }
}