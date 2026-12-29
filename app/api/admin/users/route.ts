import { connection, NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/application/authService";
import { adminUsersRepo } from "@/infrastructure";
import { handleRouteError, HttpError } from "@/lib/apiHelpers";
import { isValidEmail } from "@/lib/errorMessages";
import { invalidateAdminStatsCache } from "@/lib/cacheTags";

interface CreateUserBody {
  email?: string;
  password?: string;
  username?: string;
  role?: "admin" | "user";
  isActive?: boolean;
}

const MAX_LIMIT = 100;
const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

export async function GET(req: NextRequest) {
  await connection();

  try {
    await requireAdmin();

    const { searchParams } = new URL(req.url);
    const parsedPage = parseInt(searchParams.get("page") || "1", 10);
    const parsedLimit = parseInt(searchParams.get("limit") || "10", 10);
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const limit =
      Number.isFinite(parsedLimit) && parsedLimit > 0
        ? Math.min(parsedLimit, MAX_LIMIT)
        : 10;
    const search = searchParams.get("search") || "";

    const result = await adminUsersRepo.list({ page, limit, search });
    return NextResponse.json(result);
  } catch (error) {
    return handleRouteError("Erreur GET /api/admin/users:", error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    const body = (await req.json().catch(() => null)) as CreateUserBody | null;
    const {
      email = "",
      password = "",
      username = "",
      role = "user",
      isActive = true,
    } = body ?? {};

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim();

    if (!normalizedEmail || !password || !normalizedUsername) {
      throw new HttpError(
        400,
        "Les champs email, mot de passe et nom d'utilisateur sont obligatoires"
      );
    }
    if (!isValidEmail(normalizedEmail)) {
      throw new HttpError(400, "Adresse email invalide");
    }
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
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      throw new HttpError(
        400,
        "Le mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre"
      );
    }

    const normalizedRole = role === "admin" ? "admin" : "user";
    const created = await adminUsersRepo.create({
      email: normalizedEmail,
      password,
      username: normalizedUsername,
      role: normalizedRole,
      isActive: Boolean(isActive),
    });

    invalidateAdminStatsCache();
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return handleRouteError("Erreur POST /api/admin/users:", error);
  }
}
