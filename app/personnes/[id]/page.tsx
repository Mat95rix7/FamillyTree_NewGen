import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Loading from "@/components/Loading";
import PersonneDetailContent from "@/components/PersonneDetailContent";
import { getOnePersonne } from "@/application/personnesService";
import { requireActiveUserPage } from "@/lib/pageAuth";
import { HttpError } from "@/lib/apiHelpers";

type Props = { params: Promise<{ id: string }> };

export default function PersonneDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <PersonneDetail params={params} />
    </Suspense>
  );
}

async function PersonneDetail({ params }: Props) {
  await connection();
  const user = await requireActiveUserPage();
  const { id } = await params;

  let personne;
  try {
    personne = await getOnePersonne(id);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) notFound();
    throw error;
  }

  return (
    <PersonneDetailContent
      personne={personne}
      isAdmin={user.role === "admin"}
    />
  );
}
