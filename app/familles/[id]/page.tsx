// app/familles/[id]/page.tsx
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import Loading from "@/components/Loading";
import FamilleContent from "@/components/FamilleContent";
import { getFamilleByHommeMarie } from "@/application/famillesService";
import { getSupabaseServer } from "@/infrastructure/db/supabase/supabaseServer";

// Même exigence que la route API : utilisateur connecté et actif
async function verifierUtilisateurActif() {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("isActive")
    .eq("id", user.id)
    .single();
  if (profile?.isActive !== true) redirect("/unauthorized");
}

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
  await verifierUtilisateurActif();

  const { id } = await params;
  const famille = await getFamilleByHommeMarie(id);
  if (!famille) notFound();

  return <FamilleContent famille={famille} />;
}