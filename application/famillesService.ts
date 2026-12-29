import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { familleRepo } from "@/infrastructure";
import { getAge } from "@/lib/utils";
import { HttpError } from "@/lib/apiHelpers";
import { CACHE_TAGS } from "@/lib/cacheTags";
import type { FamilleData, Personne } from "@/types";

function withAge(personne: Personne | null | undefined): Personne | null {
  if (!personne) return null;
  return {
    ...personne,
    age: getAge(personne.birth_date, personne.date_deces),
  };
}

export async function getHommesMaries(): Promise<Personne[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.familles, CACHE_TAGS.personnes);

  const hommes = await familleRepo.findHommesMaries();
  return hommes.map((homme) => ({
    ...homme,
    age: getAge(homme.birth_date, homme.date_deces),
  }));
}

export async function getFamilleByHommeMarie(
  pereId: string
): Promise<FamilleData> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.familles, CACHE_TAGS.personnes);

  const found = await familleRepo.findHommeMarieWithConjoint(pereId);
  if (!found) {
    throw new HttpError(404, "Homme marié non trouvé");
  }

  const { homme: mari, conjoint: epouse } = found;
  if (!mari.conjointId) {
    throw new HttpError(404, "Cette personne n'est pas mariée");
  }

  const aggregate = await familleRepo.findFamilleAggregate(mari, epouse);

  return {
    pere: withAge(aggregate.pere),
    mere: withAge(aggregate.mere),
    enfants: aggregate.enfants.map((enfant) => ({
      ...enfant,
      age: getAge(enfant.birth_date, enfant.date_deces),
    })),
    grand_pere_paternel: withAge(aggregate.grand_pere_paternel),
    grand_mere_paternelle: withAge(aggregate.grand_mere_paternelle),
    grand_pere_maternel: withAge(aggregate.grand_pere_maternel),
    grand_mere_maternelle: withAge(aggregate.grand_mere_maternelle),
    is_mari: true,
    nb_enfants: aggregate.enfants.length,
  };
}
