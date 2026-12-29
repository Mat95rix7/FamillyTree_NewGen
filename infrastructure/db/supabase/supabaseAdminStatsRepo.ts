import "server-only";
import { supabaseAdmin } from "@/infrastructure/db/supabase/supabaseAdmin";
import type { AdminStatsRepo, AdminStatsSummary } from "@/application/adminStatsService";

export const supabaseAdminStatsRepo: AdminStatsRepo = {
  async getStats(): Promise<AdminStatsSummary> {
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

    return {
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
    };
  },
};