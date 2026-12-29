import { connection, NextResponse, type NextRequest } from "next/server";
import { getAllPersonnes, createPersonne } from "@/application/personnesService";
import { requireActiveUser, requireAdmin } from "@/application/authService";
import { handleRouteError } from "@/lib/apiHelpers";

export async function GET() {
  await connection();
  try {
    await requireActiveUser();
    const personnes = await getAllPersonnes();
    return NextResponse.json(personnes);
  } catch (error) {
    return handleRouteError("Erreur GET /api/personnes:", error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const formData = await request.formData();
    const personne = await createPersonne(formData);
    return NextResponse.json(personne, { status: 201 });
  } catch (error) {
    return handleRouteError("Erreur POST /api/personnes:", error);
  }
}
