import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { personRepo, mediaStorage } from "@/infrastructure";
import { getAge } from "@/lib/utils";
import { HttpError } from "@/lib/apiHelpers";
import { CACHE_TAGS, invalidateGenealogyCache } from "@/lib/cacheTags";
import type { Personne } from "@/types";
import type { PersonneWriteInput } from "@/infrastructure/contracts/PersonRepo";

const MAX_PHOTO_SIZE = 5 * 1024 * 1024; // 5 Mo
const ALLOWED_PHOTO_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

function getField(formData: FormData, key: string): string | null {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : null;
}

function getPhotoFile(formData: FormData): File | null {
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return null;
  if (!ALLOWED_PHOTO_TYPES.has(file.type)) {
    throw new HttpError(
      400,
      "Format d'image non supporté (JPEG, PNG, WebP, GIF ou AVIF attendu)"
    );
  }
  if (file.size > MAX_PHOTO_SIZE) {
    throw new HttpError(413, "L'image ne doit pas dépasser 5 Mo");
  }
  return file;
}

function buildPersonnePayload(formData: FormData): PersonneWriteInput {
  return {
    first_name: getField(formData, "first_name") ?? "",
    last_name: getField(formData, "last_name") ?? "",
    gender: getField(formData, "gender") ?? "",
    birth_date: getField(formData, "birth_date") ?? "",
    birth_place: getField(formData, "birth_place") || null,
    fatherId: getField(formData, "fatherId") || null,
    motherId: getField(formData, "motherId") || null,
    conjointId: getField(formData, "conjointId") || null,
    date_deces:
      getField(formData, "date_deces") || getField(formData, "dateDeces") || null,
    notes: getField(formData, "notes") || null,
  };
}

function validatePersonnePayload(payload: PersonneWriteInput) {
  if (
    !payload.first_name ||
    !payload.last_name ||
    !payload.gender ||
    !payload.birth_date
  ) {
    throw new HttpError(
      400,
      "Les champs nom, prénom, sexe et date de naissance sont obligatoires"
    );
  }

  if (payload.gender !== "Homme" && payload.gender !== "Femme") {
    throw new HttpError(400, "Le sexe doit être Homme ou Femme");
  }

  const birthTime = Date.parse(payload.birth_date);
  if (Number.isNaN(birthTime)) {
    throw new HttpError(400, "Date de naissance invalide");
  }

  if (payload.date_deces) {
    const deathTime = Date.parse(payload.date_deces);
    if (Number.isNaN(deathTime)) {
      throw new HttpError(400, "Date de décès invalide");
    }
    if (deathTime < birthTime) {
      throw new HttpError(
        400,
        "La date de décès ne peut pas précéder la date de naissance"
      );
    }
  }
}

const sameId = (a: unknown, b: unknown): boolean =>
  a != null && b != null && String(a) === String(b);

export async function getAllPersonnes(): Promise<Personne[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.personnes);

  const rows = await personRepo.findAll();
  return rows.map((p) => ({
    ...p,
    age: getAge(p.birth_date, p.date_deces ?? null),
  }));
}

export async function getOnePersonne(id: string): Promise<Personne> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.personnes);

  if (!id) throw new HttpError(400, "ID de la personne requis");
  const person = await personRepo.findById(id);
  if (!person) throw new HttpError(404, "Personne non trouvée");

  return {
    ...person,
    age: getAge(person.birth_date, person.date_deces ?? null),
  };
}

export async function createPersonne(formData: FormData): Promise<Personne> {
  const payload = buildPersonnePayload(formData);
  validatePersonnePayload(payload);

  const file = getPhotoFile(formData);
  const uploaded = file
    ? await mediaStorage.uploadFile(file, { folder: "/users" })
    : null;

  try {
    const created = await personRepo.create({
      ...payload,
      photo: uploaded?.url ?? null,
      // photoKey: uploaded?.key ?? null, // si tu ajoutes la colonne en DB
    });

    if (payload.conjointId) {
      try {
        await personRepo.setConjoint(payload.conjointId, created.id);
      } catch (linkError) {
        // Compensation : ne pas laisser une personne orpheline si le lien échoue.
        await personRepo.deleteById(created.id).catch(() => undefined);
        throw linkError;
      }
    }

    invalidateGenealogyCache();
    return created;
  } catch (err) {
    if (uploaded?.key) await mediaStorage.deleteByKey(uploaded.key);
    throw err;
  }
}

export async function updatePersonne(
  id: string,
  formData: FormData
): Promise<Personne> {
  if (!id) throw new HttpError(400, "ID de la personne requis");

  const existing = await personRepo.findById(id);
  if (!existing) throw new HttpError(404, "Personne non trouvée");

  const payload = buildPersonnePayload(formData);
  validatePersonnePayload(payload);

  if (sameId(payload.fatherId, id) || sameId(payload.motherId, id)) {
    throw new HttpError(400, "Une personne ne peut pas être son propre parent");
  }

  const previousConjointId =
    existing.conjointId != null ? String(existing.conjointId) : null;
  const nextConjointId =
    payload.conjointId && !sameId(payload.conjointId, id)
      ? String(payload.conjointId)
      : null;

  const file = getPhotoFile(formData);
  const uploaded = file
    ? await mediaStorage.uploadFile(file, { folder: "/users" })
    : null;

  try {
    // 1) Mettre à jour la personne elle-même d'abord.
    const updated = await personRepo.update(id, {
      ...payload,
      conjointId: nextConjointId,
      ...(uploaded ? { photo: uploaded.url } : {}),
    });

    // 2) Puis synchroniser le lien réciproque chez les conjoints.
    try {
      if (previousConjointId && previousConjointId !== nextConjointId) {
        await personRepo.setConjoint(previousConjointId, null);
      }
      if (nextConjointId && nextConjointId !== previousConjointId) {
        await personRepo.setConjoint(nextConjointId, id);
      }
    } catch (linkError) {
      // Compensation best-effort si la synchronisation des conjoints échoue.
      await personRepo
        .update(id, {
          conjointId: previousConjointId,
          ...(uploaded ? { photo: existing.photo ?? null } : {}),
        })
        .catch(() => undefined);
      throw linkError;
    }

    invalidateGenealogyCache();
    // Tant qu'il n'y a pas de colonne photoKey, l'ancienne image n'est pas supprimée.
    return updated;
  } catch (err) {
    if (uploaded?.key) await mediaStorage.deleteByKey(uploaded.key);
    throw err;
  }
}

export async function deletePersonne(id: string) {
  if (!id) throw new HttpError(400, "ID de la personne requis");

  const existing = await personRepo.findById(id);
  if (!existing) throw new HttpError(404, "Personne non trouvée");

  const childrenCount = await personRepo.countChildren(id);
  if (childrenCount > 0) {
    throw new HttpError(
      409,
      "Impossible de supprimer une personne qui a des enfants. Veuillez d'abord gérer les relations familiales."
    );
  }

  if (existing.conjointId) {
    await personRepo.setConjoint(existing.conjointId, null);
  }

  await personRepo.deleteById(id);
  // À brancher dès que photoKey (fileId) est stocké sur Personne :
  // if (existing.photoKey) await mediaStorage.deleteByKey(existing.photoKey);

  invalidateGenealogyCache();
  return { message: "Personne supprimée avec succès", id };
}
