import "server-only";
import { supabaseAdmin } from "@/infrastructure/db/supabase/supabaseAdmin";
import { HttpError } from "@/lib/apiHelpers";
import type {
  AdminUserItem,
  AdminUsersRepo,
  CreateAdminUserInput,
  ListAdminUsersParams,
  ListAdminUsersResult,
  UpdateAdminUserInput,
} from "@/application/adminUsersService";

/** Traduit les conflits Supabase (email/username déjà utilisé) en 409 lisible. */
function throwMappedUserError(error: unknown, conflictMessage: string): never {
  const candidate = (error ?? {}) as {
    code?: unknown;
    status?: unknown;
    message?: unknown;
  };
  const code = typeof candidate.code === "string" ? candidate.code : "";
  const status = typeof candidate.status === "number" ? candidate.status : 0;
  const message =
    typeof candidate.message === "string" ? candidate.message : "";

  const isConflict =
    code === "email_exists" ||
    code === "user_already_exists" ||
    code === "23505" ||
    status === 409 ||
    status === 422 ||
    /already (registered|exists)|duplicate/i.test(message);

  if (isConflict) {
    throw new HttpError(409, conflictMessage);
  }
  throw error;
}

export const supabaseAdminUsersRepo: AdminUsersRepo = {
  async list({
    page,
    limit,
    search = "",
  }: ListAdminUsersParams): Promise<ListAdminUsersResult> {
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from("profiles")
      .select("id, username, email, role, isActive", { count: "exact" });

    const trimmed = search.trim();
    if (trimmed) {
      const term = trimmed.replace(/[(),]/g, " ").trim();
      if (term) {
        query = query.or(`username.ilike.%${term}%,email.ilike.%${term}%`);
      }
    }

    const { data, error, count } = await query
      .order("id", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    const users: AdminUserItem[] = (data ?? []).map((row) => ({
      id: String(row.id),
      username: typeof row.username === "string" ? row.username : null,
      email: typeof row.email === "string" ? row.email : null,
      role: row.role === "admin" ? "admin" : "user",
      isActive: row.isActive === true,
    }));

    return {
      users,
      pagination: {
        total: count,
        pages: Math.ceil((count || 0) / limit),
        currentPage: page,
        limit,
      },
    };
  },

  async create({
    email,
    password,
    username,
    role,
    isActive,
  }: CreateAdminUserInput): Promise<AdminUserItem> {
    const { data: user, error: createError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (createError) {
      throwMappedUserError(
        createError,
        "Un compte existe déjà avec cette adresse email"
      );
    }
    if (!user?.user) {
      throw new HttpError(500, "Création utilisateur échouée");
    }

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .insert([{ id: user.user.id, username, role, isActive, email }]);

    if (profileError) {
      try {
        await supabaseAdmin.auth.admin.deleteUser(user.user.id);
      } catch {
        // Nettoyage best-effort : on remonte l'erreur de profil initiale.
      }
      throwMappedUserError(
        profileError,
        "Ce nom d'utilisateur ou cette adresse email est déjà utilisé"
      );
    }

    return {
      id: user.user.id,
      email,
      username,
      role,
      isActive,
    };
  },

  async update(id: string, input: UpdateAdminUserInput): Promise<void> {
    const patch: Record<string, unknown> = {};
    if (input.username !== undefined) patch.username = input.username;
    if (input.email !== undefined) patch.email = input.email;
    if (input.role !== undefined) patch.role = input.role;
    if (input.isActive !== undefined) patch.isActive = input.isActive;

    // 1) Mettre à jour l'email d'authentification d'abord, pour pouvoir
    //    restaurer l'ancien email si la mise à jour du profil échoue.
    let previousEmail: string | null = null;
    if (input.email) {
      const { data: currentUser, error: getError } =
        await supabaseAdmin.auth.admin.getUserById(id);
      if (getError) throw getError;
      previousEmail = currentUser.user?.email ?? null;

      const { error: emailError } =
        await supabaseAdmin.auth.admin.updateUserById(id, {
          email: input.email,
        });
      if (emailError) {
        throwMappedUserError(
          emailError,
          "Un compte existe déjà avec cette adresse email"
        );
      }
    }

    // 2) Mettre à jour le profil.
    if (Object.keys(patch).length > 0) {
      const { error: profileError } = await supabaseAdmin
        .from("profiles")
        .update(patch)
        .eq("id", id);

      if (profileError) {
        if (input.email && previousEmail) {
          try {
            await supabaseAdmin.auth.admin.updateUserById(id, {
              email: previousEmail,
            });
          } catch {
            // Restauration best-effort : on remonte l'erreur de profil initiale.
          }
        }
        throwMappedUserError(
          profileError,
          "Ce nom d'utilisateur ou cette adresse email est déjà utilisé"
        );
      }
    }
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (error) throw error;
  },
};