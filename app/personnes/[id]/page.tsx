import { Suspense } from "react";
import PersonneDetailContent from "@/components/PersonneDetailContent";

export default function PersonneDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center text-brand mt-10 text-xl">
          Chargement...
        </div>
      }
    >
      <PersonneDetailContent />
    </Suspense>
  );
}
