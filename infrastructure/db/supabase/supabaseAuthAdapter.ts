import "server-only";
import type {
  AuthPort,
  AuthSessionIdentity,
  AuthSessionUser,
  SignUpResult,
} from "@/infrastructure/contracts/AuthPort";
import { supabaseAdmin } from "@/infrastructure/db/supabase/supabaseAdmin";
import { getSupabaseServer } from "@/infrastructure/db/supabase/supabaseServer";
import { HttpError, isNextInternalError } from "@/lib/apiHelpers";

export const supabaseAuthAdapter: AuthPort = {
  async resolveIdentity(request?: Request): Promise<AuthSessionIdentity | null> {
    let header: string | null = null;
    try {
      header = request?.headers?.get("authorization") ?? null;
    } catch (error) {
      if (isNextInternalError(error)) {
        throw error;
      }
    }

    if (header?.startsWith("Bearer ")) {
      const token = header.slice(7).trim();
      if (token) {
        const { data, error } = await supabaseAdmin.auth.getUser(token);
        if (!error && data.user) {
          return {
            id: data.user.id,
            email: data.user.email ?? null,
          };
        }
      }
    }

    try {
      const supabase = await getSupabaseServer();
      const { data, error } = await supabase.auth.getUser();
      if (!error && data.user) {
        return {
          id: data.user.id,
          email: data.user.email ?? null,
        };
      }
    } catch (error) {
      if (isNextInternalError(error)) {
        throw error;
      }
      console.error("Erreur d'authentification par cookie:", error);
    }

    return null;
  },

  async signInWithPassword(
    email: string,
    password: string
  ): Promise<AuthSessionUser> {
    const supabase = await getSupabaseServer();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new HttpError(400, error.message);
    }

    if (!data.user) {
      throw new HttpError(401, "Authentification échouée");
    }

    return {
      id: data.user.id,
      email: data.user.email ?? null,
    };
  },

  async signUp(
    email: string,
    password: string,
    username: string
  ): Promise<SignUpResult> {
    const supabase = await getSupabaseServer();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });

    if (error) {
      throw new HttpError(400, error.message);
    }

    return {
      needsEmailConfirmation: !data.session,
    };
  },

  async signOut(): Promise<void> {
    const supabase = await getSupabaseServer();
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new HttpError(400, error.message);
    }
  },
};