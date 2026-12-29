import { connection, NextResponse, type NextRequest } from "next/server";
import {
  getOnePersonne,
  updatePersonne,
  deletePersonne,
} from "@/application/personnesService";
import { requireActiveUser, requireAdmin } from "@/application/authService";
import { handleRouteError } from "@/lib/apiHelpers";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  await connection();
  try {
    await requireActiveUser();
    const { id } = await params;
    const personne = await getOnePersonne(id);
    return NextResponse.json(personne);
  } catch (error) {
    return handleRouteError("Erreur GET /api/personnes/[id]:", error);
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await params;
    const formData = await request.formData();
    const personne = await updatePersonne(id, formData);
    return NextResponse.json(personne);
  } catch (error) {
    return handleRouteError("Erreur PUT /api/personnes/[id]:", error);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await params;
    const result = await deletePersonne(id);
    return NextResponse.json(result);
  } catch (error) {
    return handleRouteError("Erreur DELETE /api/personnes/[id]:", error);
  }
}
