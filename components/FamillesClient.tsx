"use client";

import { memo, useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { getPhotoUrl } from "@/lib/utils";
import type { Personne } from "@/types";
import PhotoImage from "@/components/PhotoImage";

const PAGE_SIZE = 12;

const FamilleCard = memo(function FamilleCard({ pere }: { pere: Personne }) {
  const photoSrc = getPhotoUrl(pere.photo);

  return (
    <div className="card bg-surface-alt text-white shadow-lg rounded-2xl h-full flex flex-col items-center p-6">
      <Link
        href={`/familles/${pere.id}`}
        className="flex flex-col items-center text-white hover:text-brand-300 transition rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-alt"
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
        <h3 className="text-xl font-bold mb-1">
          {pere.last_name?.charAt(0)}. {pere.first_name}
        </h3>
        <span className="inline-block bg-brand text-fg-inverse font-semibold px-3 py-1 rounded-full mt-1">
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
      <h1 className="text-3xl font-bold text-brand-300 mb-8">
        Liste des Familles ( {filteredFamilles.length} )
      </h1>
      <div className="mb-6 bg-surface/50 backdrop-blur-sm rounded-lg p-4 shadow-lg flex flex-col sm:flex-row sm:items-center gap-4 mx-5 md:mx-0">
        <div className="flex flex-1 items-center gap-4">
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
            placeholder="Nom, prénom..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="flex-1 px-4 py-2 rounded-md bg-surface-raised text-white placeholder:text-fg-muted border border-border-strong focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>
        <button
          type="button"
          aria-pressed={groupBy}
          onClick={() => setGroupBy((value) => !value)}
          className="w-full sm:w-auto px-4 py-2 rounded-md bg-brand-500 hover:bg-brand-600 text-white font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        >
          {groupBy ? "Afficher sans tri" : "Trier par nom de famille"}
        </button>
      </div>

      {filteredFamilles.length === 0 ? (
        <div
          role="status"
          className="bg-warning-100 text-warning-800 rounded p-4 text-center"
        >
          Aucune Famille trouvée.
        </div>
      ) : groupedFamilles ? (
        groupedFamilles.lastNames.map((lastName) => (
          <div key={lastName} className="mb-10 mx-5 md:mx-0">
            <h2 className="text-2xl font-bold text-brand-200 mb-4">
              {lastName}
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 ">
              {groupedFamilles.groups[lastName].map((pere) => (
                <FamilleCard key={pere.id} pere={pere} />
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mx-5 md:mx-0">
          {pagedFamilles.map((pere) => (
            <FamilleCard key={pere.id} pere={pere} />
          ))}
        </div>
      )}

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
    </div>
  );
}
