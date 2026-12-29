import "server-only";
import { cache } from "react";
import { authPort, profileRepo } from "@/infrastructure";
import { HttpError } from "@/lib/apiHelpers";
import { isValidEmail } from "@/lib/errorMessages";

export interface AuthUser {
  id: string;
  email: string | null;
  username: string | null;
  role: "admin" | "user";
  isActive: boolean;
}

export interface AuthProfileSummary {
  role: "admin" | "user";
  username: string | null;
  isActive: boolean;
}

export interface AuthActionResult {
  success: true;
  user?: {
    id: string;
    email: string | null;
  };
  profile?: AuthProfileSummary | null;
  needsEmailConfirmation?: boolean;
}

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

/**
 * Mémoïsé par requête (React.cache) : le layout, la page et les composants
 * serveur d'une même requête partagent une seule résolution d'identité.
 */
export const getAuthUser = cache(async (): Promise<AuthUser | null> => {
  const identity = await authPort.resolveIdentity();
  if (!identity) return null;

  const profile = await profileRepo.findById(identity.id);
  if (!profile) return null;

  return {
    id: identity.id,
    email: profile.email ?? identity.email,
    username: profile.username ?? null,
    role: profile.role,
    isActive: profile.isActive,
  };
});

export async function requireActiveUser(): Promise<AuthUser> {
  const user = await getAuthUser();
  if (!user) throw new HttpError(401, "Authentification requise");
  if (!user.isActive) throw new HttpError(403, "Compte désactivé");
  return user;
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireActiveUser();
  if (user.role !== "admin") {
    throw new HttpError(403, "Accès réservé aux administrateurs");
  }
  return user;
}

function validateEmail(email: string): string {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !isValidEmail(normalized)) {
    throw new HttpError(400, "Adresse email invalide");
  }
  return normalized;
}

function validatePassword(password: string): string {
  if (password.length < 8) {
    throw new HttpError(
      400,
      "Le mot de passe doit contenir au moins 8 caractères"
    );
  }
  if (!/[A-Z]/.test(password)) {
    throw new HttpError(
      400,
      "Le mot de passe doit contenir au moins une majuscule"
    );
  }
  if (!/[0-9]/.test(password)) {
    throw new HttpError(
      400,
      "Le mot de passe doit contenir au moins un chiffre"
    );
  }
  return password;
}

function validateUsername(username: string): string {
  const normalized = username.trim();
  if (normalized.length < 3 || normalized.length > 20) {
    throw new HttpError(
      400,
      "Le nom d'utilisateur doit contenir entre 3 et 20 caractères"
    );
  }
  if (!USERNAME_REGEX.test(normalized)) {
    throw new HttpError(
      400,
      "Le nom d'utilisateur ne peut contenir que des lettres, chiffres et _"
    );
  }
  return normalized;
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<AuthActionResult> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) {
    throw new HttpError(400, "Email et mot de passe requis");
  }
  if (!isValidEmail(normalizedEmail)) {
    throw new HttpError(400, "Adresse email invalide");
  }

  const user = await authPort.signInWithPassword(normalizedEmail, password);
  // Renvoie aussi le profil pour que le client n'ait pas à refaire
  // un appel /api/auth/user juste après la connexion.
  const profile = await profileRepo.findById(user.id);
  return {
    success: true,
    user: { id: user.id, email: user.email },
    profile: profile
      ? {
          role: profile.role,
          username: profile.username ?? null,
          isActive: profile.isActive,
        }
      : null,
  };
}

export async function registerWithEmail(
  email: string,
  password: string,
  username: string
): Promise<AuthActionResult> {
  if (!email || !password || !username) {
    throw new HttpError(
      400,
      "Email, mot de passe et nom d'utilisateur requis"
    );
  }

  const normalizedEmail = validateEmail(email);
  const validatedPassword = validatePassword(password);
  const normalizedUsername = validateUsername(username);

  const result = await authPort.signUp(
    normalizedEmail,
    validatedPassword,
    normalizedUsername
  );
  return {
    success: true,
    needsEmailConfirmation: result.needsEmailConfirmation,
  };
}

export async function logoutSession(): Promise<AuthActionResult> {
  await authPort.signOut();
  return { success: true };
}
