import { NextResponse, type NextRequest } from "next/server";
import {
  getOnePersonne,
  updatePersonne,
  deletePersonne,
} from "@/application/personnesService";
import { requireActiveUser, requireAdmin } from "@/application/authService";
import { jsonError } from "@/lib/apiHelpers";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    await requireActiveUser(request);
    const { id } = await params;
    const personne = await getOnePersonne(id);
    return NextResponse.json(personne);
  } catch (error) {
    console.error("Erreur GET /api/personnes/[id]:", error);
    return jsonError(error);
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const formData = await request.formData();
    const personne = await updatePersonne(id, formData);
    return NextResponse.json(personne);
  } catch (error) {
    console.error("Erreur PUT /api/personnes/[id]:", error);
    return jsonError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const result = await deletePersonne(id);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Erreur DELETE /api/personnes/[id]:", error);
    return jsonError(error);
  }
}