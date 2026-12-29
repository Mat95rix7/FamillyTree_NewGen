import "server-only";
import { supabaseAdmin as supabase } from "@/infrastructure/db/supabase/supabaseAdmin";
import type {
  FamilleAggregate,
  FamilleRepo,
  HommeMarieAvecConjoint,
} from "@/infrastructure/contracts/FamilleRepo";
import type { Id, Personne } from "@/types";

const FAMILLE_PERSONNE_COLUMNS =
  "id, first_name, last_name, gender, birth_date, birth_place, date_deces, fatherId, motherId, conjointId, notes, photo";

function sanitizeIdForFilter(id: Id): string {
  return String(id).replace(/[^a-zA-Z0-9_-]/g, "");
}

async function fetchPersonneById(id: Id | null | undefined): Promise<Personne | null> {
  if (id == null) return null;
  const { data, error } = await supabase
    .from("personne")
    .select(FAMILLE_PERSONNE_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return (data as Personne | null) ?? null;
}

export const supabaseFamilleRepo: FamilleRepo = {
  async findHommesMaries(): Promise<Personne[]> {
    const { data, error } = await supabase
      .from("personne")
      .select("id, first_name, last_name, birth_date, photo, conjointId, date_deces")
      .eq("gender", "Homme")
      .not("conjointId", "is", null)
      .order("last_name", { ascending: true });

    if (error) {
      throw error;
    }

    return (data ?? []) as Personne[];
  },

  async findHommeMarieWithConjoint(id: Id): Promise<HommeMarieAvecConjoint | null> {
    const { data: mariRaw, error } = await supabase
      .from("personne")
      .select(`${FAMILLE_PERSONNE_COLUMNS}, conjoint:conjointId(${FAMILLE_PERSONNE_COLUMNS})`)
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null;
      throw error;
    }
    if (!mariRaw) return null;

    const { conjoint, ...mari } = mariRaw as unknown as Personne & {
      conjoint?: Personne | null;
    };

    return {
      homme: mari as Personne,
      conjoint: conjoint ?? null,
    };
  },

  async findFamilleAggregate(
    pere: Personne,
    mere: Personne | null
  ): Promise<FamilleAggregate> {
    const safePereId = sanitizeIdForFilter(pere.id);
    const safeMereId = mere ? sanitizeIdForFilter(mere.id) : "";

    const childrenFilter =
      safeMereId && safeMereId !== safePereId
        ? `fatherId.eq.${safePereId},motherId.eq.${safeMereId}`
        : safeMereId
          ? `fatherId.eq.${safePereId},motherId.eq.${safeMereId}`
          : `fatherId.eq.${safePereId}`;

    const [
      enfantsResult,
      grand_pere_paternel,
      grand_mere_paternelle,
      grand_pere_maternel,
      grand_mere_maternelle,
    ] = await Promise.all([
      supabase
        .from("personne")
        .select(FAMILLE_PERSONNE_COLUMNS)
        .or(childrenFilter),
      fetchPersonneById(pere.fatherId),
      fetchPersonneById(pere.motherId),
      fetchPersonneById(mere?.fatherId),
      fetchPersonneById(mere?.motherId),
    ]);

    if (enfantsResult.error) throw enfantsResult.error;

    return {
      pere,
      mere,
      enfants: (enfantsResult.data ?? []) as Personne[],
      grand_pere_paternel,
      grand_mere_paternelle,
      grand_pere_maternel,
      grand_mere_maternelle,
    };
  },
};
