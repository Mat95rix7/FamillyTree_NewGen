import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Loading from "@/components/Loading";
import PersonForm from "@/components/PersonForm";
import {
  getAllPersonnes,
  getOnePersonne,
} from "@/application/personnesService";
import { requireAdminPage } from "@/lib/pageAuth";
import { HttpError } from "@/lib/apiHelpers";

type Props = { params: Promise<{ id: string }> };

export default function EditPersonnePage({ params }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <EditPersonne params={params} />
    </Suspense>
  );
}

async function EditPersonne({ params }: Props) {
  await connection();
  await requireAdminPage();
  const { id } = await params;

  let personData;
  try {
    personData = await getOnePersonne(id);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) notFound();
    throw error;
  }

  const personnes = await getAllPersonnes();
  return (
    <PersonForm mode="edit" initialData={personData} personnes={personnes} />
  );
}
