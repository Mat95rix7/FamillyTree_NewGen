// components/PersonCard.tsx
import { memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { getPhotoUrl } from "@/lib/FetchAPI";
import type { Personne } from "@/types";

interface PersonCardProps {
  personne: Personne;
}

function PersonCard({ personne }: PersonCardProps) {
  const birthYear = personne.birth_date
    ? new Date(personne.birth_date).getFullYear()
    : "Né(e) ?";

  return (
    <Link href={`/personnes/${personne.id}`} className="block">
      <div className="relative bg-surface rounded-xl px-4 py-6 shadow hover:shadow-lg hover:scale-[1.02] transition cursor-pointer flex items-center gap-8 mx-5 md:mx-0">
        <Image
          src={getPhotoUrl(personne.photo)}
          alt={personne.first_name || "Photo de profil"}
          width={80}
          height={80}
          loading="eager"
          className="mt-0! size-20 shrink-0 rounded-full border-2 border-brand-500 bg-surface-raised object-cover"
        />
        <div className="flex-1">
          <h3 className="text-brand-200 font-bold">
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
        <div className="absolute top-0 right-0 bg-warning-400 text-fg-inverse font-bold text-md px-2 rounded-bl-lg rounded-tr-xl">
          {birthYear}
        </div>
      </div>
    </Link>
  );
}

export default memo(PersonCard);
