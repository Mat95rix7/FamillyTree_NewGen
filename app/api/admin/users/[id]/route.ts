import { NextResponse, type NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { requireAdmin } from "@/lib/apiAuth";
import { jsonError, HttpError } from "@/lib/apiHelpers";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface UpdateUserBody {
  username?: string;
  email?: string;
  role?: string;
  isActive?: boolean;
}

export async function PUT(req: NextRequest, { params }: RouteContext) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { id } = await params;
    const body = (await req.json()) as UpdateUserBody;
    const { username, email, role, isActive } = body ?? {};

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update({ username, role, isActive, email })
      .eq("id", id);

    if (profileError) throw profileError;

    if (email) {
      const { error: emailError } =
        await supabaseAdmin.auth.admin.updateUserById(id, { email });
      if (emailError) throw emailError;
    }

    return NextResponse.json({
      message: "Utilisateur mis à jour avec succès",
    });
  } catch (error) {
    console.error("Erreur PUT /api/admin/users/[id]:", error);
    return jsonError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { id } = await params;

    if (id === auth.id) {
      throw new HttpError(
        400,
        "Vous ne pouvez pas supprimer votre propre compte"
      );
    }

    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (error) throw error;

    return NextResponse.json({
      message: "Utilisateur supprimé avec succès",
    });
  } catch (error) {
    console.error("Erreur DELETE /api/admin/users/[id]:", error);
    return jsonError(error);
  }
}
