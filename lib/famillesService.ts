import { supabaseAdmin as supabase } from "@/lib/supabaseAdmin";
import { getAge } from "@/lib/getAge";
import { HttpError } from "@/lib/apiHelpers";
import type { FamilleData, Id, Personne } from "@/types";

function withAge(personne: Personne | null | undefined): Personne | null {
  if (!personne) return null;
  return {
    ...personne,
    age: getAge(personne.birth_date, personne.date_deces),
  };
}

async function fetchPersonneById(
  id: Id | null | undefined
): Promise<Personne | null> {
  if (id == null) return null;
  const { data, error } = await supabase
    .from("personne")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as Personne | null) ?? null;
}

export async function getHommesMaries(): Promise<Personne[]> {
  const { data, error } = await supabase
    .from("personne")
    .select(
      "id, first_name, last_name, birth_date, photo, conjointId, date_deces"
    )
    .eq("gender", "Homme")
    .not("conjointId", "is", null);

  if (error) {
    throw new Error("Erreur Supabase: " + error.message);
  }

  return (data || []).map((homme: Personne) => ({
    ...homme,
    age: getAge(homme.birth_date, homme.date_deces),
  }));
}

export async function getFamilleByHommeMarie(
  pereId: string
): Promise<FamilleData> {
  // 1. Récupérer le père et sa conjointe en une seule requête
  const { data: mariRaw, error: errorMari } = await supabase
    .from("personne")
    .select("*, conjoint:conjointId(*)")
    .eq("id", pereId)
    .single();

  if (errorMari || !mariRaw) {
    throw new HttpError(404, "Homme marié non trouvé");
  }

  const { conjoint, ...mari } = mariRaw as Personne & {
    conjoint?: Personne | null;
  };

  if (!mari.conjointId) {
    throw new HttpError(404, "Cette personne n'est pas mariée");
  }

  const epouse = conjoint ?? null;

  // 2. Enfants + grands-parents en parallèle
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
      .or(`fatherId.eq.${mari.id},motherId.eq.${epouse?.id ?? 0}`),
    fetchPersonneById(mari.fatherId),
    fetchPersonneById(mari.motherId),
    fetchPersonneById(epouse?.fatherId),
    fetchPersonneById(epouse?.motherId),
  ]);

  if (enfantsResult.error) throw enfantsResult.error;

  const enfants = (enfantsResult.data ?? []) as Personne[];

  return {
    pere: withAge(mari as Personne),
    mere: withAge(epouse),
    enfants: enfants.map((enfant) => ({
      ...enfant,
      age: getAge(enfant.birth_date, enfant.date_deces),
    })),
    grand_pere_paternel: withAge(grand_pere_paternel),
    grand_mere_paternelle: withAge(grand_mere_paternelle),
    grand_pere_maternel: withAge(grand_pere_maternel),
    grand_mere_maternelle: withAge(grand_mere_maternelle),
    is_mari: true,
    nb_enfants: enfants.length,
  };
}
