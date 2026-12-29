import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { adminStatsRepo } from "@/infrastructure";
import { CACHE_TAGS } from "@/lib/cacheTags";
import type { AdminStats } from "@/types";

export type AdminStatsSummary = AdminStats;

export interface AdminStatsRepo {
  getStats(): Promise<AdminStats>;
}

export async function getAdminStats(): Promise<AdminStats> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.adminStats);
  return adminStatsRepo.getStats();
}
