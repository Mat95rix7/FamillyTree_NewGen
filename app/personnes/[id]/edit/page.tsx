import { Suspense } from "react";
import EditPersonneContent from "@/components/EditPersonneContent";

export default function EditPersonnePage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center min-h-screen">
          <div className="text-brand-300">Chargement...</div>
        </div>
      }
    >
      <EditPersonneContent />
    </Suspense>
  );
}
