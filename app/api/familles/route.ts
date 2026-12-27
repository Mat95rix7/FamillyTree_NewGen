import { NextResponse, type NextRequest } from "next/server";
import { getHommesMaries } from "@/lib/famillesService";
import { requireActiveUser } from "@/lib/apiAuth";
import { jsonError } from "@/lib/apiHelpers";

export async function GET(request: NextRequest) {
  const auth = await requireActiveUser(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const hommes = await getHommesMaries();
    return NextResponse.json(hommes);
  } catch (error) {
    console.error("Erreur GET /api/familles:", error);
    return jsonError(error);
  }
}
