import { Suspense } from "react";
import { connection } from "next/server";
import Loading from "@/components/Loading";
import AdminDashboard from "@/components/AdminDash";
import { requireAdminPage } from "@/lib/pageAuth";
import { getAdminStats } from "@/application/adminStatsService";
import type { AdminStats } from "@/types";

export default function AdminPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AdminContent />
    </Suspense>
  );
}

async function AdminContent() {
  await connection();
  await requireAdminPage();

  let stats: AdminStats | null = null;
  let statsError: string | null = null;
  try {
    stats = await getAdminStats();
  } catch (error) {
    console.error("Erreur chargement statistiques admin:", error);
    statsError = "Impossible de charger les statistiques.";
  }

  return <AdminDashboard initialStats={stats} initialStatsError={statsError} />;
}
