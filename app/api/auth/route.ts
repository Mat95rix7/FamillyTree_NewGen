import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServer } from "@/lib/supabaseServer";
import { jsonError } from "@/lib/apiHelpers";

interface AuthBody {
  action?: string;
  email?: string;
  password?: string;
  username?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AuthBody | null;
    const { action, email, password, username } = body ?? {};

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    const supabase = await getSupabaseServer();

    if (action === "login") {
      if (!email || !password) {
        return NextResponse.json(
          { error: "Email et mot de passe requis" },
          { status: 400 }
        );
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({
        success: true,
        user: { id: data.user?.id, email: data.user?.email },
      });
    }

    if (action === "register") {
      if (!email || !password || !username) {
        return NextResponse.json(
          { error: "Email, mot de passe et nom d'utilisateur requis" },
          { status: 400 }
        );
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username } },
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({
        success: true,
        // Si la confirmation d'email est activée, aucune session n'est créée.
        needsEmailConfirmation: !data.session,
      });
    }

    if (action === "logout") {
      const { error } = await supabase.auth.signOut();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Erreur POST /api/auth:", error);
    return jsonError(error);
  }
}
