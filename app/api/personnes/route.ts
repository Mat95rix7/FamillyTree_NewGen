import { NextResponse, type NextRequest } from "next/server";
import { getAllPersonnes, createPersonne } from "@/lib/personnesService";
import { requireActiveUser, requireAdmin } from "@/lib/apiAuth";
import { jsonError } from "@/lib/apiHelpers";

export async function GET(request: NextRequest) {
  const auth = await requireActiveUser(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const personnes = await getAllPersonnes();
    return NextResponse.json(personnes);
  } catch (error) {
    console.error("Erreur GET /api/personnes:", error);
    return jsonError(error);
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const formData = await request.formData();
    const personne = await createPersonne(formData);
    return NextResponse.json(personne, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/personnes:", error);
    return jsonError(error);
  }
}
