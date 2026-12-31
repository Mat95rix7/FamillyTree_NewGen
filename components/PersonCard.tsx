// components/PersonCard.tsx
import { memo } from "react";
import Link from "next/link";
import { getPhotoUrl } from "@/lib/utils";
import type { Personne } from "@/types";
import PhotoImage from "@/components/PhotoImage";

interface PersonCardProps {
  personne: Personne;
}

function PersonCard({ personne }: PersonCardProps) {
  const birthYear = personne.birth_date
    ? new Date(personne.birth_date).getFullYear()
    : "Né(e) ?";
  const photoSrc = getPhotoUrl(personne.photo);

  return (
    <Link
      href={`/personnes/${personne.id}`}
      className="block h-full min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {/* Pas de marge latérale ici : la grille de la page s'en charge */}
      <div className="relative h-full bg-surface rounded-xl border border-border-subtle px-3 sm:px-4 pt-8 pb-4 sm:pb-6 shadow hover:shadow-lg hover:scale-[1.02] transition cursor-pointer flex items-center gap-3 sm:gap-6">
        <PhotoImage
          src={photoSrc}
          alt={personne.first_name || "Photo de profil"}
          width={80}
          height={80}
          pixelSize={80}
          className="mt-0! size-14 sm:size-20 shrink-0 rounded-full border-2 border-brand-500 bg-surface-raised object-cover"
        />
        <div className="flex-1 min-w-0 break-words">
          <h3 className="text-brand-800 font-bold">
            {personne.last_name} {personne.first_name}
          </h3>
          <p>
            {personne.gender === "Homme" ? "Fils de " : "Fille de "}
            <span className="text-fg-muted">
              {personne.father ? personne.father.first_name : "Inconnu"}
            </span>
          </p>
          <p className="text-sm text-fg-muted">
            {personne.gender || "Genre ?"} –{" "}
            {personne.birth_place || "Lieu ?"}
          </p>
        </div>
        <div className="absolute top-0 right-0 bg-warning-400 text-warning-800 font-bold text-sm sm:text-base px-2 rounded-bl-lg rounded-tr-xl">
          {birthYear}
        </div>
      </div>
    </Link>
  );
}

export default memo(PersonCard);
