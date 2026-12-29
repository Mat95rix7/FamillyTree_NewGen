import "server-only";

export interface AdminGenderDistributionItem {
  gender: string | null;
  count?: number;
  [key: string]: unknown;
}

export interface AdminStatsSummary {
  users: Array<{ role: "admin" | "user"; count: unknown }>;
  persons: {
    totalPersons: unknown;
    deceased: unknown;
    averageAge: unknown;
  };
  genderDistribution: AdminGenderDistributionItem[];
  familiesCount: number;
}

export interface AdminStatsRepo {
  getStats(): Promise<AdminStatsSummary>;
}