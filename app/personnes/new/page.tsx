import { Suspense } from "react";
import { connection } from "next/server";
import Loading from "@/components/Loading";
import PersonForm from "@/components/PersonForm";
import { getAllPersonnes } from "@/application/personnesService";
import { requireAdminPage } from "@/lib/pageAuth";

export default function AddPersonnePage() {
  return (
    <Suspense fallback={<Loading />}>
      <AddPersonne />
    </Suspense>
  );
}

async function AddPersonne() {
  await connection();
  await requireAdminPage();
  const personnes = await getAllPersonnes();

  return <PersonForm mode="add" personnes={personnes} />;
}
