import { NextResponse, type NextRequest } from "next/server";
import { getAllPersonnes, createPersonne } from "@/application/personnesService";
import { requireActiveUser, requireAdmin } from "@/application/authService";
import { jsonError } from "@/lib/apiHelpers";

export async function GET(request: NextRequest) {
  try {
    await requireActiveUser(request);
    const personnes = await getAllPersonnes();
    return NextResponse.json(personnes);
  } catch (error) {
    console.error("Erreur GET /api/personnes:", error);
    return jsonError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const formData = await request.formData();
    const personne = await createPersonne(formData);
    return NextResponse.json(personne, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/personnes:", error);
    return jsonError(error);
  }
}