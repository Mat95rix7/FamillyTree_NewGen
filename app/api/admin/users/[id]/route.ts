import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/application/authService";
import { adminUsersRepo } from "@/infrastructure";
import { handleRouteError, HttpError } from "@/lib/apiHelpers";
import { isValidEmail } from "@/lib/errorMessages";
import { invalidateAdminStatsCache } from "@/lib/cacheTags";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface UpdateUserBody {
  username?: string;
  email?: string;
  role?: "admin" | "user";
  isActive?: boolean;
}

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin();

    const { id } = await params;
    const body = (await req.json().catch(() => null)) as UpdateUserBody | null;
    const { username, email, role, isActive } = body ?? {};

    const normalizedUsername =
      username === undefined ? undefined : username.trim();
    if (normalizedUsername !== undefined) {
      if (
        normalizedUsername.length < 3 ||
        normalizedUsername.length > 20 ||
        !USERNAME_REGEX.test(normalizedUsername)
      ) {
        throw new HttpError(
          400,
          "Le nom d'utilisateur doit contenir 3 à 20 caractères (lettres, chiffres et _)"
        );
      }
    }

    const normalizedEmail = email === undefined ? undefined : email.trim().toLowerCase();
    if (normalizedEmail !== undefined && !isValidEmail(normalizedEmail)) {
      throw new HttpError(400, "Adresse email invalide");
    }

    await adminUsersRepo.update(id, {
      username: normalizedUsername,
      email: normalizedEmail,
      role: role === undefined ? undefined : role === "admin" ? "admin" : "user",
      isActive,
    });

    invalidateAdminStatsCache();
    return NextResponse.json({
      message: "Utilisateur mis à jour avec succès",
    });
  } catch (error) {
    return handleRouteError("Erreur PUT /api/admin/users/[id]:", error);
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    const auth = await requireAdmin();
    const { id } = await params;

    if (id === auth.id) {
      throw new HttpError(
        400,
        "Vous ne pouvez pas supprimer votre propre compte"
      );
    }

    await adminUsersRepo.delete(id);

    invalidateAdminStatsCache();
    return NextResponse.json({
      message: "Utilisateur supprimé avec succès",
    });
  } catch (error) {
    return handleRouteError("Erreur DELETE /api/admin/users/[id]:", error);
  }
}
