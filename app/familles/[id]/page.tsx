// app/familles/[id]/page.tsx
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Loading from "@/components/Loading";
import FamilleContent from "@/components/FamilleContent";
import { getFamilleByHommeMarie } from "@/application/famillesService";
import { requireActiveUserPage } from "@/lib/pageAuth";
import { HttpError } from "@/lib/apiHelpers";

type Props = { params: Promise<{ id: string }> };

export default function FamillePage({ params }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <Famille params={params} />
    </Suspense>
  );
}

async function Famille({ params }: Props) {
  // Tout ce qui suit s'exécute à chaque requête, pas au prérendu
  await connection();
  await requireActiveUserPage();

  const { id } = await params;
  let famille;
  try {
    famille = await getFamilleByHommeMarie(id);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) notFound();
    throw error;
  }

  return <FamilleContent famille={famille} />;
}
