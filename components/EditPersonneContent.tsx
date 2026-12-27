"use client";
import { useParams } from "next/navigation";
import PersonForm from "@/components/PersonForm";
import { useApi } from "@/hooks/useApi";
import type { Personne } from "@/types";

export default function EditPersonneContent() {
  const { id } = useParams<{ id: string }>();
  const { data: personData, loading, error } = useApi<Personne>(
    id ? `/personnes/${id}` : null
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-brand-300">Chargement...</div>
      </div>
    );
  }

  if (error || !personData) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-danger-400">
          {error || "Erreur lors du chargement de la personne"}
        </div>
      </div>
    );
  }

  return <PersonForm mode="edit" initialData={personData} />;
}
