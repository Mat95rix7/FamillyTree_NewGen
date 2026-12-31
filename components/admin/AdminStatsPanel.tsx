import type { ReactNode } from "react";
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

function StatCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="bg-surface-light border border-border-subtle rounded-xl shadow p-4 sm:p-6">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="shrink-0">{icon}</div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-medium text-fg-muted leading-snug">
            {label}
          </p>
          <p className="text-xl sm:text-2xl font-bold text-foreground break-words">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminStatsPanel({
  stats,
  error = null,
}: AdminStatsPanelProps) {
  return (
    <div className="py-2 sm:py-4">
      <h2 className="text-lg sm:text-xl font-semibold text-brand-800 mb-4 sm:mb-6">
        Tableau de bord
      </h2>

      {error ? (
        <div
          role="alert"
          className="text-center text-danger-700 py-8 sm:py-12 px-2"
        >
          {error}
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
            <StatCard
              icon={
                <UserCheck
                  className="h-7 w-7 sm:h-8 sm:w-8 text-success-600"
                  aria-hidden
                />
              }
              label="Personnes"
              value={stats.persons.totalPersons}
            />

            <StatCard
              icon={
                <Home
                  className="h-7 w-7 sm:h-8 sm:w-8 text-secondary-600"
                  aria-hidden
                />
              }
              label="Familles"
              value={stats.familiesCount ?? 0}
            />

            <StatCard
              icon={
                <Calendar
                  className="h-7 w-7 sm:h-8 sm:w-8 text-secondary-600"
                  aria-hidden
                />
              }
              label="Âge moyen"
              value={`${Math.round(Number(stats.persons.averageAge ?? 0))} ans`}
            />

            <StatCard
              icon={
                <Users
                  className="h-7 w-7 sm:h-8 sm:w-8 text-info-600"
                  aria-hidden
                />
              }
              label="Total Utilisateurs"
              value={stats.users.reduce(
                (sum: number, user) =>
                  sum + parseInt(String(user.count), 10),
                0
              )}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-6">
            <div className="bg-surface-light border border-border-subtle rounded-xl shadow p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold text-brand-800 mb-3 sm:mb-4">
                Répartition par rôle
              </h3>
              {stats.users.length === 0 ? (
                <p className="text-sm text-fg-muted">
                  Aucune donnée disponible.
                </p>
              ) : (
                <div className="space-y-3">
                  {stats.users.map((user) => (
                    <div
                      key={user.role}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="min-w-0 break-words text-sm text-fg-muted capitalize">
                        {user.role === "admin"
                          ? "Administrateurs"
                          : "Utilisateurs"}
                      </span>
                      <span className="shrink-0 text-sm text-fg-muted font-medium">
                        {user.count}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-surface-light border border-border-subtle rounded-xl shadow p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold text-brand-800 mb-3 sm:mb-4">
                Répartition par genre
              </h3>
              {stats.genderDistribution.length === 0 ? (
                <p className="text-sm text-fg-muted">
                  Aucune donnée disponible.
                </p>
              ) : (
                <div className="space-y-3">
                  {stats.genderDistribution.map((gender, idx) => (
                    <div
                      key={gender.gender ?? idx}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="min-w-0 break-words text-sm text-fg-muted capitalize">
                        {gender.gender || "Non spécifié"}
                      </span>
                      <span className="shrink-0 text-sm text-fg-muted font-medium">
                        {gender.count}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <div role="status" className="text-center py-10 sm:py-12">
          <div
            className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-info-600 mx-auto"
            aria-hidden="true"
          />
          <span className="sr-only">Chargement des statistiques…</span>
        </div>
      )}
    </div>
  );
}
