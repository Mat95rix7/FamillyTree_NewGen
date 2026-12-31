"use client";

import Link from "next/link";
import {
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import PersonCard from "@/components/PersonCard";
import UpcomingBirthdays from "./UpcomingBirthdays";
import type { Personne } from "@/types";

type SortKey = "last_name" | "first_name" | "gender" | "birth_date";

interface SortConfig {
  key: SortKey | null;
  direction: "asc" | "desc";
}

interface UpcomingBirthday extends Personne {
  daysUntilBirthday: number;
  birthdayDate: Date;
}

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "last_name", label: "Nom" },
  { key: "first_name", label: "Prénom" },
  { key: "gender", label: "Genre" },
  { key: "birth_date", label: "Année" },
];

const PAGE_SIZE = 12;
const EMPTY_BIRTHDAYS: UpcomingBirthday[] = [];

// Mêmes marges latérales que la navbar et la page Familles
const PAGE_X = "mx-3 sm:mx-5 md:mx-0";

function getUpcomingBirthdays(
  personnes: Personne[],
  daysToCheck = 30
): UpcomingBirthday[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const currentYear = today.getFullYear();

  return personnes
    .map((person): UpcomingBirthday | null => {
      if (!person.birth_date) return null;

      const birthDate = new Date(person.birth_date);
      const birthdayThisYear = new Date(
        currentYear,
        birthDate.getMonth(),
        birthDate.getDate()
      );

      // Si l'anniversaire est déjà passé cette année, regarder l'année prochaine
      if (birthdayThisYear < today) {
        birthdayThisYear.setFullYear(currentYear + 1);
      }

      // Math.round : un changement d'heure ne décale pas le nombre de jours
      const daysUntilBirthday = Math.round(
        (birthdayThisYear.getTime() - today.getTime()) /
          (1000 * 60 * 60 * 24)
      );

      if (daysUntilBirthday >= 0 && daysUntilBirthday <= daysToCheck) {
        return {
          ...person,
          daysUntilBirthday,
          birthdayDate: birthdayThisYear,
        };
      }
      return null;
    })
    .filter((p): p is UpcomingBirthday => p !== null)
    .sort((a, b) => a.daysUntilBirthday - b.daysUntilBirthday)
    .slice(0, 6);
}

interface PersonnesClientProps {
  personnes: Personne[];
  isAdmin: boolean;
}

export default function PersonnesClient({
  personnes,
  isAdmin,
}: PersonnesClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: null,
    direction: "asc",
  });
  const [page, setPage] = useState(1);

  // Recherche + tri mémoïsés (filtrage différé pour garder la saisie fluide)
  const sorted = useMemo(() => {
    const query = deferredSearchTerm.trim().toLowerCase();
    const filtered = personnes.filter((p) =>
      `${p.first_name ?? ""} ${p.last_name ?? ""} ${p.birth_place ?? ""}`
        .toLowerCase()
        .includes(query)
    );

    const key = sortConfig.key;
    if (!key) return filtered;

    const sign = sortConfig.direction === "asc" ? 1 : -1;

    return filtered.sort((a, b) => {
      const aVal = String(a[key] || "");
      const bVal = String(b[key] || "");
      // Les valeurs vides restent à la fin, dans les deux sens
      if (!aVal || !bVal) return Number(!aVal) - Number(!bVal);

      const comparison =
        key === "birth_date"
          ? new Date(aVal).getTime() - new Date(bVal).getTime()
          : aVal.localeCompare(bVal, "fr", { sensitivity: "base" });

      return sign * comparison;
    });
  }, [personnes, deferredSearchTerm, sortConfig]);

  // Le calcul dépend de la date du jour : on le fait après montage pour ne pas
  // lire l'horloge pendant le prerender (incompatible avec cacheComponents).
  const [upcomingBirthdays, setUpcomingBirthdays] =
    useState<UpcomingBirthday[]>(EMPTY_BIRTHDAYS);

  useEffect(() => {
    startTransition(() => {
      setUpcomingBirthdays(getUpcomingBirthdays(personnes));
    });
  }, [personnes]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = sorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleSort = (key: SortKey) => {
    const direction: "asc" | "desc" =
      sortConfig.key === key && sortConfig.direction === "asc" ? "desc" : "asc";
    setSortConfig({ key, direction });
    setPage(1);
  };

  return (
    <div className="container py-8 mx-auto">
      <h1 className={`text-2xl sm:text-3xl font-bold text-brand-700 mb-8 ${PAGE_X}`}>
        Liste des personnes ({sorted.length})
      </h1>

      <UpcomingBirthdays birthdays={upcomingBirthdays} />

      {/* Barre de recherche et bouton */}
      <div
        className={`mb-6 flex flex-col sm:flex-row sm:items-center gap-4 bg-surface/50 backdrop-blur-sm rounded-lg p-3 sm:p-4 shadow-lg ${PAGE_X}`}
      >
        <div className="flex flex-1 min-w-0 flex-col min-[430px]:flex-row min-[430px]:items-center gap-2 min-[430px]:gap-4">
          <label
            htmlFor="search"
            className="text-brand-800 font-medium whitespace-nowrap"
          >
            Rechercher :
          </label>
          <input
            id="search"
            type="search"
            autoComplete="off"
            placeholder="Nom, prénom, lieu..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="w-full min-w-0 min-[430px]:flex-1 px-4 py-2 rounded-md bg-surface-raised text-foreground placeholder:text-fg-muted border border-border-strong focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>

        {isAdmin && (
          <Link
            href="/personnes/new"
            className="w-full sm:w-auto shrink-0 text-center font-semibold py-2 px-4 rounded-md bg-brand hover:bg-brand-hover text-fg-inverse transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            + Ajouter une personne
          </Link>
        )}
      </div>

      {/* Tri (petits écrans) : liste déroulante */}
      <div className={`flex items-center gap-2 mb-4 text-sm min-[430px]:hidden ${PAGE_X}`}>
        <label htmlFor="sort" className="text-fg-muted whitespace-nowrap">
          Trier par :
        </label>
        <select
          id="sort"
          value={sortConfig.key ?? ""}
          onChange={(e) => {
            const key = SORT_OPTIONS.find((o) => o.key === e.target.value)?.key;
            setSortConfig({ key: key ?? null, direction: "asc" });
            setPage(1);
          }}
          className="flex-1 min-w-0 px-3 py-2 rounded-md bg-surface-raised text-foreground border border-border-strong focus:outline-none focus:ring-2 focus:ring-brand"
        >
          <option value="">Aucun</option>
          {SORT_OPTIONS.map(({ key, label }) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        {sortConfig.key && (
          <button
            type="button"
            onClick={() => handleSort(sortConfig.key!)}
            aria-label={
              sortConfig.direction === "asc"
                ? "Tri croissant, passer en décroissant"
                : "Tri décroissant, passer en croissant"
            }
            className="shrink-0 px-3 py-2 rounded-md bg-brand-600 hover:bg-brand-700 text-fg-inverse focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            {sortConfig.direction === "asc" ? "▲" : "▼"}
          </button>
        )}
      </div>

      {/* Tri (à partir de 430px) : boutons */}
      <div
        className={`hidden min-[430px]:flex flex-wrap items-center gap-2 sm:gap-4 mb-4 text-sm ${PAGE_X}`}
        role="group"
        aria-labelledby="sort-label"
      >
        <span id="sort-label" className="text-fg-muted">
          Trier par :
        </span>
        {SORT_OPTIONS.map(({ key, label }) => {
          const isActive = sortConfig.key === key;
          const directionLabel =
            sortConfig.direction === "asc" ? "croissant" : "décroissant";
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleSort(key)}
              className={`px-3 py-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 ${
                isActive
                  ? "bg-brand-600 hover:bg-brand-700 text-fg-inverse"
                  : "bg-surface-raised hover:bg-surface-hover text-foreground"
              }`}
            >
              {label}
              {isActive && (
                <>
                  {" "}
                  <span aria-hidden="true">
                    {sortConfig.direction === "asc" ? "▲" : "▼"}
                  </span>
                  <span className="sr-only">, tri {directionLabel}</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Affichage cartes */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8 ${PAGE_X}`}
      >
        {paged.length > 0 ? (
          paged.map((personne) => (
            <PersonCard key={personne.id} personne={personne} />
          ))
        ) : (
          <div
            role="status"
            className="bg-warning-100 text-warning-800 rounded p-4 text-center col-span-full"
          >
            {searchTerm
              ? `Aucune personne trouvée pour "${searchTerm}"`
              : "Aucune personne trouvée."}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mt-8 mx-3 text-sm">
          <button
            type="button"
            onClick={() => setPage(Math.max(1, safePage - 1))}
            disabled={safePage === 1}
            className="px-3 sm:px-4 py-2 rounded-md bg-surface-raised text-foreground hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Précédent
          </button>
          <span className="text-fg-muted">
            Page {safePage} sur {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage(Math.min(totalPages, safePage + 1))}
            disabled={safePage === totalPages}
            className="px-3 sm:px-4 py-2 rounded-md bg-surface-raised text-foreground hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Suivant
          </button>
        </div>
      )}

      {/* Résultat count */}
      {searchTerm && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 text-center text-brand-700"
        >
          {sorted.length} personne{sorted.length > 1 ? "s" : ""} trouvée
          {sorted.length > 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}
