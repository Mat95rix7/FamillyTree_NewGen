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
  `w-1/2 py-4 px-1 border-b-2 font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-400 rounded-t ${
    isActive
      ? "border-info-400 text-info-400"
      : "border-transparent text-fg-muted hover:text-white"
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
    <div className="min-h-screen dark-bg-animated">
      {/* En-tête */}
      <header className="shadow-sm border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-2xl font-bold text-white">Administration</h1>
            <div className="flex items-center space-x-4">
              <ShieldCheck className="h-6 w-6 text-success-600" aria-hidden />
              <span className="text-xl text-neutral-200 font-bold">
                Administrateur
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav aria-label="Sections d'administration" className="border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 my-3 sm:px-6 lg:px-8">
          <div
            role="tablist"
            aria-label="Sections d'administration"
            className="flex space-x-8 justify-around"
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
              <BarChart3 className="inline h-4 w-4 mr-2" aria-hidden />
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
              <Users className="inline h-4 w-4 mr-2" aria-hidden />
              Utilisateurs
            </button>
          </div>
        </div>
      </nav>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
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
