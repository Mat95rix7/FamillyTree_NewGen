import { getAge } from "@/lib/utils";
import type { Id, Personne } from "@/types";

export const MIN_PARENT_AGE = 20;
export const MIN_AGE_DIFFERENCE = 15;

export const toIdString = (id: Id | null | undefined): string | null =>
  id == null ? null : String(id);

export function buildPersonIndex(personnes: Personne[]): Map<string, Personne> {
  const index = new Map<string, Personne>();
  for (const personne of personnes) {
    if (personne.id != null) index.set(String(personne.id), personne);
  }
  return index;
}

/**
 * Vrai si `personId` est un descendant de `ancestorId`
 * (parcours itératif + Set pour éviter les boucles infinies).
 */
export function isDescendantOf(
  personId: Id | null | undefined,
  ancestorId: Id | null | undefined,
  index: Map<string, Personne>
): boolean {
  if (personId == null || ancestorId == null) return false;

  const target = String(ancestorId);
  const visited = new Set<string>();
  const stack: string[] = [String(personId)];

  while (stack.length > 0) {
    const currentId = stack.pop()!;
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const person = index.get(currentId);
    if (!person) continue;

    for (const parentId of [person.fatherId, person.motherId]) {
      if (parentId == null) continue;
      const parentKey = String(parentId);
      if (parentKey === target) return true;
      if (!visited.has(parentKey)) stack.push(parentKey);
    }
  }

  return false;
}

export function getParentOptions(
  personnes: Personne[],
  personnesById: Map<string, Personne>,
  currentPersonId: Id | null,
  currentAge: number
): { fatherOptions: Personne[]; motherOptions: Personne[] } {
  const filterParent = (targetGender: "Homme" | "Femme"): Personne[] =>
    personnes.filter((p) => {
      if (p.gender !== targetGender) return false;
      if (
        currentPersonId != null &&
        String(p.id) === String(currentPersonId)
      ) {
        return false;
      }

      const age = getAge(p.birth_date) ?? 0;
      if (age < MIN_PARENT_AGE) return false;
      if (currentAge > 0 && age - currentAge < MIN_AGE_DIFFERENCE) {
        return false;
      }

      // Ne peut pas être un descendant de la personne actuelle (cycle)
      if (
        currentPersonId != null &&
        isDescendantOf(p.id, currentPersonId, personnesById)
      ) {
        return false;
      }

      return true;
    });

  return {
    fatherOptions: filterParent("Homme"),
    motherOptions: filterParent("Femme"),
  };
}

export function getConjointOptions(
  personnes: Personne[],
  personnesById: Map<string, Personne>,
  gender: string,
  currentPersonId: Id | null
): Personne[] {
  if (!gender) return [];
  const targetGender = gender === "Homme" ? "Femme" : "Homme";
  const currentIdString = currentPersonId != null ? String(currentPersonId) : null;

  return personnes.filter((p) => {
    if (p.gender !== targetGender) return false;
    if (currentIdString != null && String(p.id) === currentIdString) {
      return false;
    }

    const age = getAge(p.birth_date) ?? 0;
    if (age < MIN_PARENT_AGE) return false;

    if (currentIdString != null) {
      if (isDescendantOf(p.id, currentPersonId, personnesById)) return false;
      if (isDescendantOf(currentPersonId, p.id, personnesById)) return false;
    }

    // Ne peut pas déjà avoir un conjoint (sauf s'il est déjà lié à cette personne)
    if (p.conjointId != null && String(p.conjointId) !== currentIdString) {
      return false;
    }

    return true;
  });
}
