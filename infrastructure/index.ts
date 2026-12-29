import "server-only";
import { supabasePersonRepo } from "./db/supabase/supabasePersonRepo";
import { supabaseFamilleRepo } from "./db/supabase/supabaseFamilleRepo";
import { supabaseProfileRepo } from "./db/supabase/supabaseProfileRepo";
import { imagekitStorage } from "./storage/imagekit/imagekitStorage";
import { supabaseAuthAdapter } from "./db/supabase/supabaseAuthAdapter";
import { supabaseAdminStatsRepo } from "./db/supabase/supabaseAdminStatsRepo";
import { supabaseAdminUsersRepo } from "./db/supabase/supabaseAdminUsersRepo";

export const personRepo = supabasePersonRepo;
export const familleRepo = supabaseFamilleRepo;
export const adminStatsRepo = supabaseAdminStatsRepo;
export const adminUsersRepo = supabaseAdminUsersRepo;
export const profileRepo = supabaseProfileRepo;
export const mediaStorage = imagekitStorage;
export const authPort = supabaseAuthAdapter;