"use client";

import { memo, useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { getPhotoUrl } from "@/lib/utils";
import type { Personne } from "@/types";
import PhotoImage from "@/components/PhotoImage";

const PAGE_SIZE = 12;

// 1 colonne sous 360px, 2 colonnes ensuite, 4 sur grand écran
const GRID_CLASS =
  "grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8";

const FamilleCard = memo(function FamilleCard({ pere }: { pere: Personne }) {
  const photoSrc = getPhotoUrl(pere.photo);

  return (
    <div className="card bg-surface-alt text-foreground shadow-lg rounded-2xl h-full min-w-0 flex flex-col items-center p-3 sm:p-6">
      <Link
        href={`/familles/${pere.id}`}
        className="w-full min-w-0 flex flex-col items-center text-center text-foreground hover:text-brand-700 transition rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-alt"
      >
        <PhotoImage
          src={photoSrc}
          alt={`Photo de ${pere.first_name ?? ""} ${pere.last_name ?? ""}`}
          width={90}
          height={90}
          pixelSize={90}
          style={{ width: 90, height: 90, objectFit: "cover" }}
          className="object-cover rounded-full border-4 border-brand mb-3 shadow-md"
        />
        <h3 className="w-full break-words text-base sm:text-xl font-bold mb-1">
          {pere.last_name?.charAt(0)}. {pere.first_name}
        </h3>
        <span className="inline-block whitespace-nowrap bg-brand text-fg-inverse text-sm sm:text-base font-semibold px-2 sm:px-3 py-1 rounded-full mt-1">
          Voir la famille
        </span>
      </Link>
    </div>
  );
});

interface FamillesClientProps {
  peres: Personne[];
}

export default function FamillesClient({ peres }: FamillesClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [groupBy, setGroupBy] = useState(false);
  const [page, setPage] = useState(1);

  const filteredFamilles = useMemo(() => {
    const query = deferredSearchTerm.trim().toLowerCase();
    if (!query) return peres;
    return peres.filter((pere) =>
      `${pere.first_name ?? ""} ${pere.last_name ?? ""}`
        .toLowerCase()
        .includes(query)
    );
  }, [peres, deferredSearchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredFamilles.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedFamilles = useMemo(
    () =>
      filteredFamilles.slice(
        (safePage - 1) * PAGE_SIZE,
        safePage * PAGE_SIZE
      ),
    [filteredFamilles, safePage]
  );

  const groupedFamilles = useMemo(() => {
    if (!groupBy) return null;
    const groups: Record<string, Personne[]> = {};
    for (const pere of pagedFamilles) {
      const lastName = pere.last_name || "Inconnu";
      if (!groups[lastName]) groups[lastName] = [];
      groups[lastName].push(pere);
    }
    return {
      groups,
      lastNames: Object.keys(groups).sort((a, b) =>
        a.localeCompare(b, "fr")
      ),
    };
  }, [pagedFamilles, groupBy]);

  return (
    <div className="container py-8 mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold text-brand-700 mb-8 mx-3 sm:mx-5 md:mx-0">
        Liste des Familles ( {filteredFamilles.length} )
      </h1>
      <div className="mb-6 bg-surface/50 backdrop-blur-sm rounded-lg p-3 sm:p-4 shadow-lg flex flex-col sm:flex-row sm:items-center gap-4 mx-3 sm:mx-5 md:mx-0">
        <div className="flex flex-1 flex-col min-[430px]:flex-row min-[430px]:items-center gap-2 min-[430px]:gap-4">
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
            placeholder="Nom, prénom..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="w-full min-w-0 min-[430px]:flex-1 px-4 py-2 rounded-md bg-surface-raised text-foreground placeholder:text-fg-muted border border-border-strong focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>
        <button
          type="button"
          aria-pressed={groupBy}
          onClick={() => setGroupBy((value) => !value)}
          className="w-full sm:w-auto px-4 py-2 rounded-md bg-brand hover:bg-brand-hover text-fg-inverse font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          {groupBy ? "Afficher sans tri" : "Trier par nom de famille"}
        </button>
      </div>

      {filteredFamilles.length === 0 ? (
        <div
          role="status"
          className="bg-warning-100 text-warning-800 rounded p-4 text-center mx-3 sm:mx-5 md:mx-0"
        >
          Aucune Famille trouvée.
        </div>
      ) : groupedFamilles ? (
        groupedFamilles.lastNames.map((lastName) => (
          <div key={lastName} className="mb-10 mx-3 sm:mx-5 md:mx-0">
            <h2 className="text-xl sm:text-2xl font-bold text-brand-700 mb-4 break-words">
              {lastName}
            </h2>
            <div className={GRID_CLASS}>
              {groupedFamilles.groups[lastName].map((pere) => (
                <FamilleCard key={pere.id} pere={pere} />
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className={`${GRID_CLASS} mx-3 sm:mx-5 md:mx-0`}>
          {pagedFamilles.map((pere) => (
            <FamilleCard key={pere.id} pere={pere} />
          ))}
        </div>
      )}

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
    </div>
  );
}
