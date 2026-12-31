import {
  Cake,
  MapPin,
  User,
  Heart,
  Info,
} from "lucide-react";
import { getPhotoUrl, formatDateFR } from "@/lib/utils";
import type { Id, Personne, RelatedPerson } from "@/types";
import PersonneDetailActions from "./PersonneDetailActions";
import PhotoImage from "./PhotoImage";

function getNomPrenom(obj?: RelatedPerson | null): string {
  return obj
    ? `${obj.first_name || ""} ${obj.last_name || ""}`.trim() || "Non renseigné"
    : "Non renseigné";
}

function getIdFamille(personne: Personne): Id | null {
  if (!personne.conjointId) return null;
  if (personne.gender === "Homme") return personne.id;
  if (personne.gender === "Femme") return personne.conjointId;
  return null;
}

interface PersonneDetailContentProps {
  personne: Personne;
  isAdmin: boolean;
}

export default function PersonneDetailContent({
  personne,
  isAdmin,
}: PersonneDetailContentProps) {
  const familleId = getIdFamille(personne);
  const photoSrc = getPhotoUrl(personne.photo);

  return (
    <div className="container py-8 mx-auto">
      <div className="max-w-3xl mx-5 md:mx-auto card bg-surface-alt text-foreground mb-8 shadow-lg border-2 border-brand rounded-2xl">
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 p-4 md:p-8">
          <div className="flex flex-col items-center justify-center md:w-1/3">
            <div className="relative">
              <PhotoImage
                src={photoSrc}
                alt={`Photo de ${personne.first_name ?? ""} ${personne.last_name ?? ""}`}
                width={208}
                height={208}
                loading="eager"
                pixelSize={208}
                className="mt-0! size-52 border-4 border-brand shadow-lg rounded-xl object-cover"
              />
              {personne.age != null && (
                <div className="absolute top-0 right-0 bg-warning-400 text-warning-800 font-bold text-xs px-2 py-1 rounded-bl-lg rounded-tr-xl border-2 border-brand md:hidden">
                  {personne.age} ans
                </div>
              )}
            </div>
            <div className="mt-2">
              <span className="hidden md:inline-block bg-brand text-fg-inverse text-sm font-semibold px-3 py-1 rounded-lg">
                {personne.gender || "Non renseigné"}
              </span>
            </div>
          </div>
          <div className="flex-1 w-full md:w-2/3">
            <div className="text-center md:text-left mb-4">
              <h1 className="text-2xl font-bold mb-2 flex flex-col md:flex-row items-center justify-center gap-2">
                <span>
                  {personne.last_name} {personne.first_name}
                </span>
                {personne.age != null && (
                  <span className="hidden md:inline-block bg-gold-600 text-fg-inverse text-xs font-bold px-2 py-1 rounded">
                    {personne.age} ans
                  </span>
                )}
              </h1>
            </div>
            <ul className="divide-y divide-surface mb-3">
              <li className="flex items-center gap-2 py-2">
                <Cake className="w-5 h-5 text-brand" aria-hidden />
                <span className="font-semibold text-brand w-1/3 truncate">
                  Date de naissance :
                </span>
                <span className="ml-1">
                  {formatDateFR(personne.birth_date) || "Non renseigné"}
                </span>
              </li>
              <li className="flex items-center gap-2 py-2">
                <MapPin className="w-5 h-5 text-brand" aria-hidden />
                <span className="font-semibold text-brand w-1/3 truncate">
                  Lieu de naissance :
                </span>
                <span className="ml-1">
                  {personne.birth_place || "Non renseigné"}
                </span>
              </li>
              <li className="flex items-center gap-2 py-2">
                <User className="w-5 h-5 text-brand" aria-hidden />
                <span className="font-semibold text-brand w-1/3">Père :</span>
                <span className="ml-1">{getNomPrenom(personne.father)}</span>
              </li>
              <li className="flex items-center gap-2 py-2">
                <User className="w-5 h-5 text-brand" aria-hidden />
                <span className="font-semibold text-brand w-1/3">Mère :</span>
                <span className="ml-1">{getNomPrenom(personne.mother)}</span>
              </li>
              <li className="flex items-center gap-2 py-2">
                <Heart className="w-5 h-5 text-rose-500" aria-hidden />
                <span className="font-semibold text-brand w-1/3">
                  Conjoint :
                </span>
                <span className="ml-1">{getNomPrenom(personne.conjoint)}</span>
              </li>
            </ul>
            {personne.notes && (
              <div className="bg-brand-50 border-l-4 border-brand text-brand-800 py-2 px-4 mb-3 flex items-center gap-2">
                <Info className="w-5 h-5 text-brand" aria-hidden />
                {personne.notes}
              </div>
            )}
          </div>
        </div>
        {/* Bloc des boutons qui prend toute la largeur */}
        <PersonneDetailActions
          personneId={personne.id}
          familleId={familleId}
          isAdmin={isAdmin}
        />
      </div>
    </div>
  );
}
