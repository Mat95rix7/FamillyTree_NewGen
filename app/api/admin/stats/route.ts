import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { requireAdmin } from "@/lib/apiAuth";
import { jsonError } from "@/lib/apiHelpers";

export async function GET(request: NextRequest) {
  // La vérification d'accès lit les headers : elle doit rester hors du try/catch
  // pour que Next.js puisse interrompre la pré-génération correctement.
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const [statsResult, genderResult, familiesResult] = await Promise.all([
      supabaseAdmin.from("admin_stats").select("*").single(),
      supabaseAdmin.from("gender_distribution").select("*"),
      supabaseAdmin
        .from("personne")
        .select("id", { count: "exact", head: true })
        .eq("gender", "Homme")
        .not("conjointId", "is", null),
    ]);

    if (statsResult.error) throw statsResult.error;
    if (genderResult.error) throw genderResult.error;
    if (familiesResult.error) throw familiesResult.error;

    const row = (statsResult.data ?? {}) as Record<string, unknown>;

    return NextResponse.json({
      users: [
        { role: "admin", count: row.total_admins },
        { role: "user", count: row.total_normal_users },
      ],
      persons: {
        totalPersons: row.total_personnes,
        deceased: row.total_decedes,
        averageAge: row.age_moyen,
      },
      genderDistribution: genderResult.data ?? [],
      familiesCount: familiesResult.count ?? 0,
    });
  } catch (error) {
    console.error("Erreur /api/admin/stats:", error);
    return jsonError(error);
  }
}
