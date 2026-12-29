import "server-only";
import { revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  personnes: "personnes",
  familles: "familles",
  adminStats: "admin-stats",
} as const;

const IMMEDIATE = { expire: 0 };

/**
 * Invalide toutes les données dérivées des personnes/familles.
 * `expire: 0` garantit que la prochaine lecture bloque jusqu'à obtenir des
 * données fraîches (pas de contenu périmé après une mutation).
 */
export function invalidateGenealogyCache(): void {
  revalidateTag(CACHE_TAGS.personnes, IMMEDIATE);
  revalidateTag(CACHE_TAGS.familles, IMMEDIATE);
  revalidateTag(CACHE_TAGS.adminStats, IMMEDIATE);
}

/** Invalide les statistiques administrateur après une mutation d'utilisateur. */
export function invalidateAdminStatsCache(): void {
  revalidateTag(CACHE_TAGS.adminStats, IMMEDIATE);
}
