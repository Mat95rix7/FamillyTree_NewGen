import { Suspense } from "react";
import { connection } from "next/server";
import Loading from "@/components/Loading";
import FamillesClient from "@/components/FamillesClient";
import { getHommesMaries } from "@/application/famillesService";
import { requireActiveUserPage } from "@/lib/pageAuth";

export default function FamillesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <FamillesData />
    </Suspense>
  );
}

async function FamillesData() {
  await connection();
  await requireActiveUserPage();
  const peres = await getHommesMaries();

  return <FamillesClient peres={peres} />;
}
