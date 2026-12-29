import "server-only";
import type { ProfileRepo, UserProfileRecord } from "@/infrastructure/contracts/ProfileRepo";
import { supabaseAdmin } from "@/infrastructure/db/supabase/supabaseAdmin";

export const supabaseProfileRepo: ProfileRepo = {
  async findById(userId: string): Promise<UserProfileRecord | null> {
    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("username, email, role, isActive")
      .eq("id", userId)
      .maybeSingle();

    if (error || !profile) return null;

    return {
      id: userId,
      username: typeof profile.username === "string" ? profile.username : null,
      email: typeof profile.email === "string" ? profile.email : null,
      role: profile.role === "admin" ? "admin" : "user",
      isActive: profile.isActive === true,
    };
  },
};