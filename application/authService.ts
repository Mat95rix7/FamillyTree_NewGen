import "server-only";
import { authPort, profileRepo } from "@/infrastructure";
import { HttpError } from "@/lib/apiHelpers";

export interface AuthUser {
  id: string;
  email: string | null;
  username: string | null;
  role: "admin" | "user";
  isActive: boolean;
}

export interface AuthActionResult {
  success: true;
  user?: {
    id: string;
    email: string | null;
  };
  needsEmailConfirmation?: boolean;
}

export async function getAuthUser(request?: Request): Promise<AuthUser | null> {
  const identity = await authPort.resolveIdentity(request);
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
}

export async function requireActiveUser(request?: Request): Promise<AuthUser> {
  const user = await getAuthUser(request);
  if (!user) throw new HttpError(401, "Authentification requise");
  if (!user.isActive) throw new HttpError(403, "Compte désactivé");
  return user;
}

export async function requireAdmin(request?: Request): Promise<AuthUser> {
  const user = await requireActiveUser(request);
  if (user.role !== "admin") {
    throw new HttpError(403, "Accès réservé aux administrateurs");
  }
  return user;
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<AuthActionResult> {
  const normalizedEmail = email.trim();
  if (!normalizedEmail || !password) {
    throw new HttpError(400, "Email et mot de passe requis");
  }

  const user = await authPort.signInWithPassword(normalizedEmail, password);
  return {
    success: true,
    user: { id: user.id, email: user.email },
  };
}

export async function registerWithEmail(
  email: string,
  password: string,
  username: string
): Promise<AuthActionResult> {
  const normalizedEmail = email.trim();
  const normalizedUsername = username.trim();
  if (!normalizedEmail || !password || !normalizedUsername) {
    throw new HttpError(
      400,
      "Email, mot de passe et nom d'utilisateur requis"
    );
  }

  const result = await authPort.signUp(
    normalizedEmail,
    password,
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