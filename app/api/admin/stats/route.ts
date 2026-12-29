import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/application/authService";
import { adminStatsRepo } from "@/infrastructure";
import { jsonError } from "@/lib/apiHelpers";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const stats = await adminStatsRepo.getStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error("Erreur /api/admin/stats:", error);
    return jsonError(error);
  }
}