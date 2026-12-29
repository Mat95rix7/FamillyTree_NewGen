import { connection, NextResponse, type NextRequest } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { getHommesMaries } from "@/application/famillesService";
import { requireActiveUser } from "@/application/authService";
import { jsonError } from "@/lib/apiHelpers";

export async function GET(request: NextRequest) {
  await connection();

  try {
    await requireActiveUser(request);
    const hommes = await getHommesMaries();
    return NextResponse.json(hommes);
  } catch (error) {
    unstable_rethrow(error);
    console.error("Erreur GET /api/familles:", error);
    return jsonError(error);
  }
}