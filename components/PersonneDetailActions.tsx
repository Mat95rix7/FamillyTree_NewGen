"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2, Trees } from "lucide-react";
import { apiFetch, readApiError } from "@/lib/FetchAPI";
import type { Id } from "@/types";

interface PersonneDetailActionsProps {
  personneId: Id;
  familleId: Id | null;
  isAdmin: boolean;
}

export default function PersonneDetailActions({
  personneId,
  familleId,
  isAdmin,
}: PersonneDetailActionsProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    if (deleting) return;
    if (!confirm("Supprimer cette personne ?")) return;

    setDeleting(true);
    setError("");
    try {
      const response = await apiFetch(`/personnes/${personneId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        router.push("/personnes");
        router.refresh();
        return;
      }
      setError(await readApiError(response, "Erreur lors de la suppression !"));
    } catch (deleteError) {
      console.error("Erreur lors de la suppression:", deleteError);
      setError("Erreur lors de la suppression !");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="px-4 md:px-8 pb-4 md:pb-8">
      {error && (
        <p role="alert" className="mb-3 text-center text-sm font-semibold text-danger-700">
          {error}
        </p>
      )}
      <div className="flex flex-col md:flex-row justify-center gap-3">
        {/* Modifier + Supprimer groupés */}
        <div className="flex flex-row gap-3 w-full sm:w-auto">
          {isAdmin && (
            <>
              <Link
                href={`/personnes/${personneId}/edit`}
                className="flex-1 sm:min-w-[110px] inline-flex items-center justify-center gap-2 !bg-gradient-to-r from-gold-600 to-gold-700 text-fg-inverse font-bold py-2 px-4 !rounded-lg shadow-md hover:scale-105 transition text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <Pencil className="w-5 h-5" aria-hidden /> Modifier
              </Link>
              <button
                onClick={() => void handleDelete()}
                disabled={deleting}
                className="flex-1 sm:min-w-[110px] inline-flex items-center justify-center gap-2 !bg-gradient-to-r from-danger-600 to-danger-700 text-fg-inverse font-bold py-2 px-4 !rounded-lg shadow-md hover:scale-105 transition text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-60 disabled:cursor-not-allowed"
                type="button"
              >
                <Trash2 className="w-5 h-5" aria-hidden />
                {deleting ? "Suppression..." : "Supprimer"}
              </button>
            </>
          )}
        </div>
        {familleId != null && (
          <Link
            href={`/familles/${familleId}`}
            className="w-full sm:min-w-[110px] inline-flex items-center justify-center gap-2 !bg-gradient-to-r from-success-600 to-success-700 text-fg-inverse font-bold py-2 px-4 !rounded-lg shadow-md hover:scale-105 transition text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <Trees className="w-5 h-5" aria-hidden />
            Voir l&#39;arbre généalogique
          </Link>
        )}
        {/* Retour à la liste */}
        <Link
          href="/personnes"
          className="w-full sm:min-w-[110px] inline-flex items-center justify-center gap-2 !bg-gradient-to-r from-brand-700 to-brand-900 text-fg-inverse font-bold py-2 px-4 !rounded-lg shadow-md hover:scale-105 transition text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden /> Retour à la liste
        </Link>
      </div>
    </div>
  );
}
