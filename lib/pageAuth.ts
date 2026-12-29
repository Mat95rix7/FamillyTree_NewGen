import "server-only";
import { redirect } from "next/navigation";
import { getAuthUser, type AuthUser } from "@/application/authService";

/** Exige un utilisateur connecté et actif dans un Server Component. */
export async function requireActiveUserPage(): Promise<AuthUser> {
  const user = await getAuthUser();
  if (!user) redirect("/auth/login");
  if (!user.isActive) redirect("/unauthorized");
  return user;
}

/** Exige un administrateur connecté et actif dans un Server Component. */
export async function requireAdminPage(): Promise<AuthUser> {
  const user = await requireActiveUserPage();
  if (user.role !== "admin") redirect("/unauthorized");
  return user;
}
