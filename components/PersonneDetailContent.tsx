"use client";
import { useParams, useRouter } from "next/navigation";
import {
  CakeIcon,
  MapPinIcon,
  UserIcon,
  HeartIcon,
  PencilSquareIcon,
  ArrowLeftIcon,
  InformationCircleIcon,
  TrashIcon,
} from "@heroicons/react/24/solid";
import { apiFetch, readApiError } from "@/lib/FetchAPI";
import { getPhotoUrl, formatDateFR } from "@/lib/utils"
import { useApi } from "@/hooks/useApi";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { TreesIcon } from "lucide-react";
import type { Id, Personne, RelatedPerson } from "@/types";

function getNomPrenom(obj?: RelatedPerson | null): string {
  return obj
    ? `${obj.first_name || ""} ${obj.last_name || ""}`.trim() || "Non renseigné"
    : "Non renseigné";
}

function getIdFamille(personne: Personne | null): Id | null {
  if (!personne?.conjointId) return null;
  if (personne.gender === "Homme") return personne.id;
  if (personne.gender === "Femme") return personne.conjointId;
  return null;
}

export default function PersonneDetailContent() {
  const { id } = useParams<{ id: string }>();
  const { data: personne, loading, error } = useApi<Personne>(
    id ? `/personnes/${id}` : null
  );
  const router = useRouter();
  const { role } = useAuth();
  const isAdmin = role === "admin";

  const handleDelete = async () => {
    if (!confirm("Supprimer cette personne ?")) return;
    try {
      const response = await apiFetch(`/personnes/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        router.push("/personnes");
      } else {
        alert(await readApiError(response, "Erreur lors de la suppression !"));
      }
    } catch (deleteError) {
      console.error("Erreur lors de la suppression:", deleteError);
      alert("Erreur lors de la suppression !");
    }
  };

  if (loading) {
    return (
      <div className="text-center text-brand mt-10 text-xl">
        Chargement...
      </div>
    );
  }
  if (error || !personne) {
    return (
      <div className="text-center text-danger-400 mt-10 text-xl">
        {error || "Personne non trouvée"}
      </div>
    );
  }

  const familleId = getIdFamille(personne);

  return (
    <div className="container py-8 mx-auto">
      <div className="max-w-3xl mx-5 md:mx-auto card bg-surface-alt text-white mb-8 shadow-lg border-2 border-brand rounded-2xl">
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 p-4 md:p-8">
          <div className="flex flex-col items-center justify-center md:w-1/3">
            <div className="relative">
              <Image
                src={getPhotoUrl(personne.photo)}
                alt="Photo"
                width={150}
                height={150}
                loading="eager"
                className="mt-0! size-52 border-4 border-brand shadow-lg rounded-xl object-cover"
              />
              {personne.age && (
                <div className="absolute top-0 right-0 bg-warning-400 text-fg-inverse font-bold text-xs px-2 py-1 rounded-bl-lg rounded-tr-xl border-2 border-brand md:hidden">
                  {personne.age} ans
                </div>
              )}
            </div>
            <div className="mt-2">
              <span className="hidden md:inline-block  bg-brand text-fg-inverse text-sm font-semibold px-3 py-1 rounded-lg">
                {personne.gender || "Non renseigné"}
              </span>
            </div>
          </div>
          <div className="flex-1 w-full md:w-2/3">
            <div className="text-center md:text-left mb-4">
              <h2 className="text-2xl font-bold mb-2 flex flex-col md:flex-row items-center justify-center  gap-2">
                <span>
                  {personne.last_name} {personne.first_name}
                </span>
                <span className="hidden md:inline-block bg-gold-600 text-white text-xs font-bold px-2 py-1 rounded">
                  {personne.age ? `${personne.age} ans` : ""}
                </span>
              </h2>
            </div>
            <ul className="divide-y divide-surface mb-3">
              <li className="flex items-center gap-2 py-2">
                <CakeIcon className="w-5 h-5 text-brand" />
                <span className="font-semibold text-brand w-1/3 truncate">
                  Date de naissance :
                </span>
                <span className="ml-1">
                  {formatDateFR(personne.birth_date) || "Non renseigné"}
                </span>
              </li>
              <li className="flex items-center gap-2 py-2">
                <MapPinIcon className="w-5 h-5 text-brand" />
                <span className="font-semibold text-brand w-1/3 truncate">
                  Lieu de naissance :
                </span>
                <span className="ml-1">
                  {personne.birth_place || "Non renseigné"}
                </span>
              </li>
              <li className="flex items-center gap-2 py-2">
                <UserIcon className="w-5 h-5 text-brand" />
                <span className="font-semibold text-brand w-1/3">Père :</span>
                <span className="ml-1">{getNomPrenom(personne.father)}</span>
              </li>
              <li className="flex items-center gap-2 py-2">
                <UserIcon className="w-5 h-5 text-brand" />
                <span className="font-semibold text-brand w-1/3">Mère :</span>
                <span className="ml-1">{getNomPrenom(personne.mother)}</span>
              </li>
              <li className="flex items-center gap-2 py-2">
                <HeartIcon className="w-5 h-5 text-rose-400" />
                <span className="font-semibold text-brand w-1/3">
                  Conjoint :
                </span>
                <span className="ml-1">{getNomPrenom(personne.conjoint)}</span>
              </li>
            </ul>
            {personne.notes && (
              <div className="bg-brand-900/30 border-l-4 border-brand text-brand-100 py-2 px-4 mb-3 flex items-center gap-2">
                <InformationCircleIcon className="w-5 h-5 text-brand" />
                {personne.notes}
              </div>
            )}
          </div>
        </div>
        {/* Bloc des boutons qui prend toute la largeur */}
        <div className="px-4 md:px-8 pb-4 md:pb-8">
          <div className="flex flex-col md:flex-row justify-center gap-3">
            {/* Modifier + Supprimer groupés */}
            <div className="flex flex-row gap-3 w-full sm:w-auto">
              {isAdmin && (
                <>
                  <button
                    onClick={() => router.push(`/personnes/${id}/edit`)}
                    className="flex-1 sm:min-w-[110px] inline-flex items-center justify-center gap-2 !bg-gradient-to-r from-warning-400 to-warning-600 text-fg-inverse font-bold py-2 px-4 !rounded-lg shadow-md hover:scale-105 transition text-base focus:outline-none"
                  >
                    <PencilSquareIcon className="w-5 h-5" /> Modifier
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex-1 sm:min-w-[110px] inline-flex items-center justify-center gap-2 !bg-gradient-to-r from-rose-500 to-danger-600 text-white font-bold py-2 px-4 !rounded-lg shadow-md hover:scale-105 transition text-base focus:outline-none"
                    type="button"
                  >
                    <TrashIcon className="w-5 h-5" /> Supprimer
                  </button>
                </>
              )}
            </div>
            {familleId != null && (
              <button
                onClick={() => router.push(`/familles/${familleId}`)}
                className="w-full sm:min-w-[110px] inline-flex items-center justify-center gap-2 !bg-gradient-to-r from-success-400 to-success-600 text-white font-bold py-2 px-4 !rounded-lg shadow-md hover:scale-105 transition text-base focus:outline-none"
              >
                <TreesIcon className="w-5 h-5" />
                Voir l&#39;arbre généalogique
              </button>
            )}
            {/* Retour à la liste */}
            <button
              onClick={() => router.push(`/personnes`)}
              className="w-full sm:min-w-[110px] inline-flex items-center justify-center gap-2 !bg-gradient-to-r from-neutral-400 to-neutral-600 text-white font-bold py-2 px-4 !rounded-lg shadow-md hover:scale-105 transition text-base focus:outline-none"
            >
              <ArrowLeftIcon className="w-5 h-5" /> Retour à la liste
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
