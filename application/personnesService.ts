import { personRepo, mediaStorage } from "@/infrastructure";
import { getAge } from "@/lib/utils";
import { HttpError } from "@/lib/apiHelpers";
import type { Personne } from "@/types";
import type { PersonneWriteInput } from "@/infrastructure/contracts/PersonRepo";

function getField(formData: FormData, key: string): string | null {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : null;
}

function getPhotoFile(formData: FormData): File | null {
  const file = formData.get("photo");
  return file instanceof File && file.size > 0 ? file : null;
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
}

const sameId = (a: unknown, b: unknown): boolean =>
  a != null && b != null && String(a) === String(b);

export async function getAllPersonnes(): Promise<Personne[]> {
  const rows = await personRepo.findAll();
  return rows.map((p) => ({
    ...p,
    age: getAge(p.birth_date, p.date_deces ?? null),
  }));
}

export async function getOnePersonne(id: string): Promise<Personne> {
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
      await personRepo.setConjoint(payload.conjointId, created.id);
    }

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
    if (previousConjointId && previousConjointId !== nextConjointId) {
      await personRepo.setConjoint(previousConjointId, null);
    }

    if (nextConjointId && nextConjointId !== previousConjointId) {
      await personRepo.setConjoint(nextConjointId, id);
    }

    const updated = await personRepo.update(id, {
      ...payload,
      conjointId: nextConjointId,
      ...(uploaded ? { photo: uploaded.url } : {}),
    });

    // Tant que tu n'as pas de colonne photoKey en DB, évite de passer existing.photo (URL) à deleteByKey
    // si ton adapter ImageKit attend un fileId.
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

  // À brancher dès que tu as photoKey (ou fileId) stocké sur Personne :
  // if (existing.photoKey) await mediaStorage.deleteByKey(existing.photoKey);

  await personRepo.deleteById(id);

  return { message: "Personne supprimée avec succès", id };
}