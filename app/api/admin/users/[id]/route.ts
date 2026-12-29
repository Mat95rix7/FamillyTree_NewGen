import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/application/authService";
import { adminUsersRepo } from "@/infrastructure";
import { HttpError, jsonError } from "@/lib/apiHelpers";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface UpdateUserBody {
  username?: string;
  email?: string;
  role?: "admin" | "user";
  isActive?: boolean;
}

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin(req);

    const { id } = await params;
    const body = (await req.json()) as UpdateUserBody;
    const { username, email, role, isActive } = body ?? {};

    await adminUsersRepo.update(id, {
      username,
      email,
      role: role === undefined ? undefined : role === "admin" ? "admin" : "user",
      isActive,
    });

    return NextResponse.json({
      message: "Utilisateur mis à jour avec succès",
    });
  } catch (error) {
    console.error("Erreur PUT /api/admin/users/[id]:", error);
    return jsonError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin(req);
    const { id } = await params;

    if (id === auth.id) {
      throw new HttpError(
        400,
        "Vous ne pouvez pas supprimer votre propre compte"
      );
    }

    await adminUsersRepo.delete(id);

    return NextResponse.json({
      message: "Utilisateur supprimé avec succès",
    });
  } catch (error) {
    console.error("Erreur DELETE /api/admin/users/[id]:", error);
    return jsonError(error);
  }
}