import "server-only";
import { supabaseAdmin } from "@/infrastructure/db/supabase/supabaseAdmin";
import type { AdminStatsRepo } from "@/application/adminStatsService";
import type { AdminStats } from "@/types";

const ADMIN_STATS_COLUMNS =
  "total_admins, total_normal_users, total_personnes, total_decedes, age_moyen";

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export const supabaseAdminStatsRepo: AdminStatsRepo = {
  async getStats(): Promise<AdminStats> {
    const [statsResult, genderResult, familiesResult] = await Promise.all([
      supabaseAdmin.from("admin_stats").select(ADMIN_STATS_COLUMNS).single(),
      // Vue `gender_distribution` : colonnes `gender` et `count`.
      supabaseAdmin.from("gender_distribution").select("gender, count"),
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
        { role: "admin", count: toNumber(row.total_admins) },
        { role: "user", count: toNumber(row.total_normal_users) },
      ],
      persons: {
        totalPersons: toNumber(row.total_personnes),
        deceased: toNumber(row.total_decedes),
        averageAge:
          row.age_moyen == null ? null : toNumber(row.age_moyen),
      },
      genderDistribution: (genderResult.data ?? []).map((item) => ({
        gender: typeof item.gender === "string" ? item.gender : null,
        count: toNumber(item.count),
      })),
      familiesCount: familiesResult.count ?? 0,
    };
  },
};
