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

      const daysUntilBirthday = Math.floor(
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

    return filtered.sort((a, b) => {
      let comparison = 0;

      if (key === "birth_date") {
        const aTime = new Date(a.birth_date || "").getTime();
        const bTime = new Date(b.birth_date || "").getTime();
        if (aTime < bTime) comparison = -1;
        else if (aTime > bTime) comparison = 1;
      } else {
        const aVal = String(a[key] || "").toLowerCase();
        const bVal = String(b[key] || "").toLowerCase();
        if (aVal < bVal) comparison = -1;
        else if (aVal > bVal) comparison = 1;
      }

      return sortConfig.direction === "asc" ? comparison : -comparison;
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
      <h1 className="text-3xl font-bold text-brand-300 mb-6 mx-5 md:mx-0">
        Liste des personnes ({sorted.length})
      </h1>

      <UpcomingBirthdays birthdays={upcomingBirthdays} />

      {/* Barre de recherche et bouton */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-surface/50 backdrop-blur-sm rounded-lg p-4 shadow-lg mx-5 md:mx-0">
          <div className="flex items-center w-full gap-2">
            <label
              htmlFor="search"
              className="text-brand-100 font-medium whitespace-nowrap"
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
              className="flex-1 px-4 py-2 rounded-md bg-surface-raised text-white placeholder:text-fg-muted border border-border-strong focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand w-full sm:w-auto"
            />
          </div>
          {isAdmin && (
            <Link
              href="/personnes/new"
              className="font-bold py-2 px-6 rounded-md bg-brand-600 hover:bg-brand-700 text-white shadow w-full sm:w-auto text-center whitespace-nowrap"
            >
              + Ajouter une personne
            </Link>
          )}
        </div>
      </div>

      {/* Tri */}
      <div
        className="flex flex-wrap items-center ps-4 gap-4 mb-4 text-sm"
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
              className={`px-3 py-1 rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${
                isActive
                  ? "bg-brand-600"
                  : "bg-surface-raised hover:bg-surface-hover"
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
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mx-4">
        {paged.length > 0 ? (
          paged.map((personne) => (
            <PersonCard key={personne.id} personne={personne} />
          ))
        ) : (
          <div
            role="status"
            className="text-center text-fg-muted col-span-full"
          >
            {searchTerm
              ? `Aucune personne trouvée pour "${searchTerm}"`
              : "Aucune personne trouvée."}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-8 text-sm">
          <button
            type="button"
            onClick={() => setPage(Math.max(1, safePage - 1))}
            disabled={safePage === 1}
            className="px-4 py-2 rounded-md bg-surface-raised text-white hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Précédent
          </button>
          <span className="text-brand-200">
            Page {safePage} sur {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage(Math.min(totalPages, safePage + 1))}
            disabled={safePage === totalPages}
            className="px-4 py-2 rounded-md bg-surface-raised text-white hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed transition"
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
          className="mt-4 text-center text-brand-300"
        >
          {sorted.length} personne{sorted.length > 1 ? "s" : ""} trouvée
          {sorted.length > 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}
