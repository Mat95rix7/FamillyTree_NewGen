import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/application/authService";
import { adminUsersRepo } from "@/infrastructure";
import { HttpError, jsonError } from "@/lib/apiHelpers";

interface CreateUserBody {
  email?: string;
  password?: string;
  username?: string;
  role?: "admin" | "user";
  isActive?: boolean;
}

const MAX_LIMIT = 100;

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);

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
    console.error("Erreur GET /api/admin/users:", error);
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin(req);

    const body = (await req.json()) as CreateUserBody;
    const { email, password, username, role = "user", isActive = true } =
      body ?? {};

    if (!email || !password || !username) {
      throw new HttpError(
        400,
        "Les champs email, mot de passe et nom d'utilisateur sont obligatoires"
      );
    }

    const normalizedRole = role === "admin" ? "admin" : "user";
    const created = await adminUsersRepo.create({
      email,
      password,
      username,
      role: normalizedRole,
      isActive: Boolean(isActive),
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/admin/users:", error);
    return jsonError(error);
  }
}