import {
  Users,
  UserCheck,
  Calendar,
  Home,
} from "lucide-react";
import type { AdminStats } from "@/types";

interface AdminStatsPanelProps {
  stats: AdminStats | null;
  error?: string | null;
}

export default function AdminStatsPanel({
  stats,
  error = null,
}: AdminStatsPanelProps) {
  return (
    <div className="px-4 py-6 sm:px-0">
      <h2 className="text-lg font-medium text-brand-800 mb-6">Tableau de bord</h2>

      {error ? (
        <div role="alert" className="text-center text-danger-700 py-12">
          {error}
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-surface-light border border-border-subtle rounded-lg shadow p-6">
              <div className="flex items-center">
                <UserCheck className="h-8 w-8 text-success-600" aria-hidden />
                <div className="ml-4">
                  <p className="text-sm font-medium text-fg-muted">
                    Personnes
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {stats.persons.totalPersons}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-surface-light border border-border-subtle rounded-lg shadow p-6">
              <div className="flex items-center">
                <Home className="h-8 w-8 text-secondary-600" aria-hidden />
                <div className="ml-4">
                  <p className="text-sm font-medium text-fg-muted">
                    Familles
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {stats.familiesCount ?? 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-surface-light border border-border-subtle rounded-lg shadow p-6">
              <div className="flex items-center">
                <Calendar className="h-8 w-8 text-secondary-600" aria-hidden />
                <div className="ml-4">
                  <p className="text-sm font-medium text-fg-muted">
                    Âge moyen
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {Math.round(Number(stats.persons.averageAge ?? 0))} ans
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-surface-light border border-border-subtle rounded-lg shadow p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-info-600" aria-hidden />
                <div className="ml-4">
                  <p className="text-sm font-medium text-fg-muted">
                    Total Utilisateurs
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {stats.users.reduce(
                      (sum: number, user) =>
                        sum + parseInt(String(user.count), 10),
                      0
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-light border border-border-subtle rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-brand-800 mb-4">
                Répartition par rôle
              </h3>
              <div className="space-y-3">
                {stats.users.map((user) => (
                  <div
                    key={user.role}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm text-fg-muted capitalize">
                      {user.role === "admin"
                        ? "Administrateurs"
                        : "Utilisateurs"}
                    </span>
                    <span className="text-sm text-fg-muted font-medium">
                      {user.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface-light border border-border-subtle rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-brand-800 mb-4">
                Répartition par genre
              </h3>
              <div className="space-y-3">
                {stats.genderDistribution.map((gender, idx) => (
                  <div
                    key={gender.gender ?? idx}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm text-fg-muted capitalize">
                      {gender.gender || "Non spécifié"}
                    </span>
                    <span className="text-sm text-fg-muted font-medium">
                      {gender.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div role="status" className="text-center py-12">
          <div
            className="animate-spin rounded-full h-12 w-12 border-b-2 border-info-600 mx-auto"
            aria-hidden="true"
          />
          <span className="sr-only">Chargement des statistiques…</span>
        </div>
      )}
    </div>
  );
}
