import "server-only";
import type {
  AuthPort,
  AuthSessionIdentity,
  AuthSessionUser,
  SignUpResult,
} from "@/infrastructure/contracts/AuthPort";
import { getSupabaseServer } from "@/infrastructure/db/supabase/supabaseServer";
import { HttpError, isNextInternalError } from "@/lib/apiHelpers";

/** Traduit les erreurs Supabase en messages génériques (pas de fuite d'infos). */
function mapSignInError(error: { code?: string; status?: number }): HttpError {
  const code = error.code ?? "";
  if (code === "email_not_confirmed") {
    return new HttpError(403, "Veuillez confirmer votre adresse email");
  }
  if (
    code === "invalid_credentials" ||
    error.status === 400 ||
    error.status === 401
  ) {
    return new HttpError(401, "Email ou mot de passe incorrect");
  }
  if (code === "over_request_rate_limit" || error.status === 429) {
    return new HttpError(
      429,
      "Trop de tentatives de connexion. Veuillez réessayer plus tard."
    );
  }
  return new HttpError(401, "Connexion impossible. Veuillez réessayer.");
}

function mapSignUpError(error: { code?: string; status?: number; message?: string }): HttpError {
  const code = error.code ?? "";
  const message = error.message ?? "";
  if (
    code === "user_already_exists" ||
    code === "email_exists" ||
    /already (registered|exists)/i.test(message)
  ) {
    return new HttpError(409, "Un compte existe déjà avec cette adresse email");
  }
  if (code === "weak_password") {
    return new HttpError(
      400,
      "Le mot de passe ne respecte pas les critères de sécurité"
    );
  }
  if (code === "over_request_rate_limit" || error.status === 429) {
    return new HttpError(
      429,
      "Trop de tentatives. Veuillez réessayer plus tard."
    );
  }
  return new HttpError(
    400,
    "Inscription impossible. Vérifiez les informations saisies."
  );
}

export const supabaseAuthAdapter: AuthPort = {
  async resolveIdentity(): Promise<AuthSessionIdentity | null> {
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
      console.error("Erreur connexion Supabase:", error.code, error.status);
      throw mapSignInError(error);
    }

    if (!data.user) {
      throw new HttpError(401, "Email ou mot de passe incorrect");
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
      console.error("Erreur inscription Supabase:", error.code, error.status);
      throw mapSignUpError(error);
    }

    return {
      needsEmailConfirmation: !data.session,
    };
  },

  async signOut(): Promise<void> {
    const supabase = await getSupabaseServer();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Erreur déconnexion Supabase:", error.code, error.status);
      throw new HttpError(400, "Déconnexion impossible. Veuillez réessayer.");
    }
  },
};
