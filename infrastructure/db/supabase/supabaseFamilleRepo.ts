import "server-only";
import { supabaseAdmin as supabase } from "@/infrastructure/db/supabase/supabaseAdmin";
import type {
  FamilleAggregate,
  FamilleRepo,
  HommeMarieAvecConjoint,
} from "@/infrastructure/contracts/FamilleRepo";
import type { Id, Personne } from "@/types";

async function fetchPersonneById(id: Id | null | undefined): Promise<Personne | null> {
  if (id == null) return null;
  const { data, error } = await supabase
    .from("personne")
    .select("*")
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
      .not("conjointId", "is", null);

    if (error) {
      throw new Error("Erreur Supabase: " + error.message);
    }

    return (data ?? []) as Personne[];
  },

  async findHommeMarieWithConjoint(id: Id): Promise<HommeMarieAvecConjoint | null> {
    const { data: mariRaw, error } = await supabase
      .from("personne")
      .select("*, conjoint:conjointId(*)")
      .eq("id", id)
      .single();

    if (error || !mariRaw) {
      if (error?.code === "PGRST116") return null;
      return null;
    }

    const { conjoint, ...mari } = mariRaw as Personne & {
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
    const [
      enfantsResult,
      grand_pere_paternel,
      grand_mere_paternelle,
      grand_pere_maternel,
      grand_mere_maternelle,
    ] = await Promise.all([
      supabase
        .from("personne")
        .select("*")
        .or(`fatherId.eq.${pere.id},motherId.eq.${mere?.id ?? 0}`),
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