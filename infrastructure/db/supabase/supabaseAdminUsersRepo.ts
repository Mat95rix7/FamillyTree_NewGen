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

    if (createError) throw createError;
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
      throw profileError;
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

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update(patch)
      .eq("id", id);

    if (profileError) throw profileError;

    if (input.email) {
      const { error: emailError } =
        await supabaseAdmin.auth.admin.updateUserById(id, {
          email: input.email,
        });
      if (emailError) throw emailError;
    }
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (error) throw error;
  },
};