import { connection, NextResponse } from "next/server";
import { getHommesMaries } from "@/application/famillesService";
import { requireActiveUser } from "@/application/authService";
import { handleRouteError } from "@/lib/apiHelpers";

export async function GET() {
  await connection();

  try {
    await requireActiveUser();
    const hommes = await getHommesMaries();
    return NextResponse.json(hommes);
  } catch (error) {
    return handleRouteError("Erreur GET /api/familles:", error);
  }
}
