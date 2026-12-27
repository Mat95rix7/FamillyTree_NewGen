import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { requireAdmin } from "@/lib/apiAuth";
import { jsonError, HttpError } from "@/lib/apiHelpers";

interface CreateUserBody {
  email?: string;
  password?: string;
  username?: string;
  role?: string;
  isActive?: boolean;
}

const MAX_LIMIT = 100;

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { searchParams } = new URL(req.url);
    const parsedPage = parseInt(searchParams.get("page") || "1", 10);
    const parsedLimit = parseInt(searchParams.get("limit") || "10", 10);
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const limit =
      Number.isFinite(parsedLimit) && parsedLimit > 0
        ? Math.min(parsedLimit, MAX_LIMIT)
        : 10;
    const search = (searchParams.get("search") || "").trim();
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from("profiles")
      .select("id, username, email, role, isActive", { count: "exact" });

    if (search) {
      // Neutralise les caractères réservés à la syntaxe de filtre PostgREST.
      const term = search.replace(/[(),]/g, " ").trim();
      if (term) {
        query = query.or(
          `username.ilike.%${term}%,email.ilike.%${term}%`
        );
      }
    }

    const { data, error, count } = await query
      .order("id", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json({
      users: data ?? [],
      pagination: {
        total: count,
        pages: Math.ceil((count || 0) / limit),
        currentPage: page,
        limit,
      },
    });
  } catch (error) {
    console.error("Erreur GET /api/admin/users:", error);
    return jsonError(error);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = (await req.json()) as CreateUserBody;
    const {
      email,
      password,
      username,
      role = "user",
      isActive = true,
    } = body ?? {};

    if (!email || !password || !username) {
      throw new HttpError(
        400,
        "Les champs email, mot de passe et nom d'utilisateur sont obligatoires"
      );
    }

    const { data: user, error: createError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (createError) throw createError;

    if (!user?.user) {
      throw new HttpError(500, "Création utilisateur échouée");
    }

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .insert([{ id: user.user.id, username, role, isActive, email }]);

    if (profileError) {
      // Évite un compte auth orphelin si la création du profil échoue.
      try {
        await supabaseAdmin.auth.admin.deleteUser(user.user.id);
      } catch {
        // Nettoyage best-effort : on remonte l'erreur de profil initiale.
      }
      throw profileError;
    }

    return NextResponse.json(
      {
        id: user.user.id,
        email,
        username,
        role,
        isActive,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erreur POST /api/admin/users:", error);
    return jsonError(error);
  }
}
