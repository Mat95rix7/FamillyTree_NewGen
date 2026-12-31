"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Users, BarChart3, ShieldCheck } from "lucide-react";
import AdminStatsPanel from "@/components/admin/AdminStatsPanel";
import AdminUsersPanel from "@/components/admin/AdminUsersPanel";
import type { AdminStats } from "@/types";

interface AdminDashboardProps {
  initialStats?: AdminStats | null;
  initialStatsError?: string | null;
}

const tabClass = (isActive: boolean) =>
  `w-full min-h-11 flex items-center justify-center gap-2 py-3 px-2 sm:py-4 border-b-2 bg-transparent font-medium text-sm sm:text-base transition-colors rounded-t focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-600 ${
    isActive
      ? "border-info-700 text-info-700"
      : "border-transparent text-fg-muted hover:bg-surface-hover hover:text-brand-800"
  }`;

export default function AdminDashboard({
  initialStats = null,
  initialStatsError = null,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"stats" | "users">("stats");

  const handleMutated = useCallback(() => {
    // Les routes API ont invalidé le cache `adminStats` : on rafraîchit le
    // Server Component pour récupérer les statistiques à jour.
    router.refresh();
  }, [router]);

  return (
    <div className="min-h-screen dark-bg-animated text-foreground">
      {/* En-tête */}
      <header className="bg-surface shadow-sm border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 py-4 sm:py-6">
            <ShieldCheck
              className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-danger-700"
              aria-hidden
            />
            <h1 className="m-0 text-xl sm:text-2xl font-bold text-brand-800">
              Administration
            </h1>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav
        aria-label="Sections d'administration"
        className="bg-surface border-b border-border-subtle"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3">
          <div
            role="tablist"
            aria-label="Sections d'administration"
            className="grid grid-cols-2 gap-2 sm:gap-4"
          >
            <button
              id="admin-tab-stats"
              type="button"
              role="tab"
              aria-selected={activeTab === "stats"}
              aria-controls="admin-panel-stats"
              tabIndex={activeTab === "stats" ? 0 : -1}
              onClick={() => setActiveTab("stats")}
              className={tabClass(activeTab === "stats")}
            >
              <BarChart3 className="h-4 w-4 shrink-0" aria-hidden />
              Statistiques
            </button>
            <button
              id="admin-tab-users"
              type="button"
              role="tab"
              aria-selected={activeTab === "users"}
              aria-controls="admin-panel-users"
              tabIndex={activeTab === "users" ? 0 : -1}
              onClick={() => setActiveTab("users")}
              className={tabClass(activeTab === "users")}
            >
              <Users className="h-4 w-4 shrink-0" aria-hidden />
              Utilisateurs
            </button>
          </div>
        </div>
      </nav>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        {activeTab === "stats" ? (
          <div
            id="admin-panel-stats"
            role="tabpanel"
            aria-labelledby="admin-tab-stats"
          >
            <AdminStatsPanel stats={initialStats} error={initialStatsError} />
          </div>
        ) : (
          <div
            id="admin-panel-users"
            role="tabpanel"
            aria-labelledby="admin-tab-users"
          >
            <AdminUsersPanel onMutated={handleMutated} />
          </div>
        )}
      </div>
    </div>
  );
}
