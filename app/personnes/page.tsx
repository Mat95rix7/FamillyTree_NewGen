import { Suspense } from "react";
import { connection } from "next/server";
import Loading from "@/components/Loading";
import PersonnesClient from "@/components/PersonnesClient";
import { getAllPersonnes } from "@/application/personnesService";
import { requireActiveUserPage } from "@/lib/pageAuth";

export default function PersonnesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <PersonnesData />
    </Suspense>
  );
}

async function PersonnesData() {
  await connection();
  const user = await requireActiveUserPage();
  const personnes = await getAllPersonnes();

  return (
    <PersonnesClient personnes={personnes} isAdmin={user.role === "admin"} />
  );
}
