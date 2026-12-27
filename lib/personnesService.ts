import { supabaseAdmin as supabase } from "@/lib/supabaseAdmin";
import imagekit from "@/lib/imagekit";
import { toFile } from "@imagekit/nodejs"
import { getAge } from "@/lib/getAge";
import { HttpError } from "@/lib/apiHelpers";
import type { Personne } from "@/types";

function getField(formData: FormData, key: string): string | null {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : null;
}

/** Extrait et envoie la photo si un fichier a été fourni dans le FormData. */
async function uploadPhotoFromFormData(
  formData: FormData
): Promise<string | null> {
  const file = formData.get("photo");
  if (!file || typeof file === "string" || file.size === 0) return null;

  const result = await imagekit.files.upload({
    file: await toFile(
      Buffer.from(await file.arrayBuffer()),
      file.name
    ),
    fileName: `${Date.now()}-${file.name}`,
    folder: "/users",
  });
  return result.url;
}

/** Supprime une photo ImageKit à partir de son URL (sans bloquer en cas d'échec). */
async function deleteUploadedPhoto(photoUrl?: string | null): Promise<void> {
  if (!photoUrl) return;
  try {
    const imageId = photoUrl.split("/").pop()?.split(".")[0];
    if (imageId) await imagekit.files.delete(imageId);
  } catch (imageError) {
    console.warn("Erreur lors de la suppression de l'image:", imageError);
  }
}

function buildPersonnePayload(formData: FormData) {
  return {
    first_name: getField(formData, "first_name"),
    last_name: getField(formData, "last_name"),
    gender: getField(formData, "gender"),
    birth_date: getField(formData, "birth_date"),
    birth_place: getField(formData, "birth_place"),
    fatherId: getField(formData, "fatherId") || null,
    motherId: getField(formData, "motherId") || null,
    conjointId: getField(formData, "conjointId") || null,
    // On accepte les deux noms de champ pour rester compatible avec les clients existants.
    date_deces:
      getField(formData, "date_deces") || getField(formData, "dateDeces") || null,
    notes: getField(formData, "notes") || null,
  };
}

function validatePersonnePayload(payload: ReturnType<typeof buildPersonnePayload>) {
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

// 🎯 Fonction principale : récupérer toutes les personnes + calcul âge
export async function getAllPersonnes(): Promise<Personne[]> {
  const { data, error } = await supabase
    .from("personne")
    .select(
      `
      *,
      father:fatherId (id, first_name, last_name),
      mother:motherId (id, first_name, last_name),
      conjoint:conjointId (id, first_name, last_name)
    `
    )
    .order("last_name", { ascending: true });

  if (error) throw error;

  return (data ?? []).map((personne: Personne) => ({
    ...personne,
    age: getAge(personne.birth_date, personne.date_deces ?? null),
  }));
}

// Lire une personne par ID
export async function getOnePersonne(id: string): Promise<Personne> {
  if (!id) {
    throw new HttpError(400, "ID de la personne requis");
  }

  const { data, error } = await supabase
    .from("personne")
    .select(
      `
      *,
      father:fatherId (id, first_name, last_name, photo),
      mother:motherId (id, first_name, last_name, photo),
      conjoint:conjointId (id, first_name, last_name, photo),
      children:personne!fatherId (id, first_name, last_name, birth_date),
      children_as_mother:personne!motherId (id, first_name, last_name, birth_date)
    `
    )
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      throw new HttpError(404, "Personne non trouvée");
    }
    throw error;
  }

  // Combiner les enfants des deux relations sans doublons (Map = O(n))
  const childrenById = new Map<string, Personne>();
  for (const child of [
    ...(data.children ?? []),
    ...(data.children_as_mother ?? []),
  ] as Personne[]) {
    childrenById.set(String(child.id), child);
  }

  const allChildren = [...childrenById.values()].sort(
    (a, b) =>
      new Date(a.birth_date || "").getTime() -
      new Date(b.birth_date || "").getTime()
  );

  return {
    ...data,
    age: getAge(data.birth_date, data.date_deces),
    children: allChildren,
    children_as_mother: undefined,
  };
}

// Créer une personne
export async function createPersonne(formData: FormData): Promise<Personne> {
  const payload = buildPersonnePayload(formData);
  validatePersonnePayload(payload);

  const photoUrl = await uploadPhotoFromFormData(formData);
  const insertData = { ...payload, photo: photoUrl };

  const { data: created, error } = await supabase
    .from("personne")
    .insert(insertData)
    .select()
    .single();

  if (error) {
    if (photoUrl) await deleteUploadedPhoto(photoUrl);
    throw error;
  }

  // Mise à jour du conjoint (réciprocité)
  if (insertData.conjointId && created) {
    const { error: conjointError } = await supabase
      .from("personne")
      .update({ conjointId: created.id })
      .eq("id", insertData.conjointId);
    if (conjointError) throw conjointError;
  }

  return created as Personne;
}

// Mettre à jour une personne
export async function updatePersonne(
  id: string,
  formData: FormData
): Promise<Personne> {
  // Récupérer la personne existante
  const { data: existing, error: fetchError } = await supabase
    .from("personne")
    .select("id, conjointId, photo")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    throw new HttpError(404, "Personne non trouvée");
  }

  const payload = buildPersonnePayload(formData);
  validatePersonnePayload(payload);

  const previousConjointId: string | null =
    existing.conjointId != null ? String(existing.conjointId) : null;
  const nextConjointId: string | null =
    payload.conjointId && !sameId(payload.conjointId, id)
      ? String(payload.conjointId)
      : null;

  const newPhotoUrl = await uploadPhotoFromFormData(formData);
  const updatedData = {
    ...payload,
    conjointId: nextConjointId,
    // On ne remplace la photo que si un nouveau fichier a été envoyé.
    ...(newPhotoUrl ? { photo: newPhotoUrl } : {}),
  };

  // Si l'ancien conjoint existe mais est différent du nouveau
  if (previousConjointId && previousConjointId !== nextConjointId) {
    const { error: oldConjointError } = await supabase
      .from("personne")
      .update({ conjointId: null })
      .eq("id", previousConjointId);
    if (oldConjointError) {
      if (newPhotoUrl) await deleteUploadedPhoto(newPhotoUrl);
      throw oldConjointError;
    }
  }

  // Si un nouveau conjoint est défini et qu'il est différent
  if (nextConjointId && nextConjointId !== previousConjointId) {
    const { error: newConjointError } = await supabase
      .from("personne")
      .update({ conjointId: id })
      .eq("id", nextConjointId);
    if (newConjointError) {
      if (newPhotoUrl) await deleteUploadedPhoto(newPhotoUrl);
      throw newConjointError;
    }
  }

  // Mise à jour finale
  const { data: updated, error: updateError } = await supabase
    .from("personne")
    .update(updatedData)
    .eq("id", id)
    .select()
    .single();

  if (updateError) {
    if (newPhotoUrl) await deleteUploadedPhoto(newPhotoUrl);
    throw updateError;
  }

  if (newPhotoUrl && existing.photo && existing.photo !== newPhotoUrl) {
    await deleteUploadedPhoto(existing.photo);
  }

  return updated as Personne;
}

export async function deletePersonne(
  id: string
): Promise<{ message: string; id: string }> {
  if (!id) {
    throw new HttpError(400, "ID de la personne requis");
  }

  // 1. Récupérer les informations de base de la personne
  const { data: personne, error: fetchError } = await supabase
    .from("personne")
    .select("id, conjointId, photo")
    .eq("id", id)
    .single();

  if (fetchError) {
    if (fetchError.code === "PGRST116") {
      throw new HttpError(404, "Personne non trouvée");
    }
    throw fetchError;
  }

  // 2. Vérifier en parallèle s'il y a des enfants (comme père ou comme mère)
  const [fatherChildren, motherChildren] = await Promise.all([
    supabase
      .from("personne")
      .select("id", { count: "exact", head: true })
      .eq("fatherId", id),
    supabase
      .from("personne")
      .select("id", { count: "exact", head: true })
      .eq("motherId", id),
  ]);

  if (fatherChildren.error) throw fatherChildren.error;
  if (motherChildren.error) throw motherChildren.error;

  if ((fatherChildren.count ?? 0) + (motherChildren.count ?? 0) > 0) {
    throw new HttpError(
      409,
      "Impossible de supprimer une personne qui a des enfants. Veuillez d'abord gérer les relations familiales."
    );
  }

  // 3. Supprimer la réciprocité du conjoint
  if (personne.conjointId) {
    const { error: conjointError } = await supabase
      .from("personne")
      .update({ conjointId: null })
      .eq("id", personne.conjointId);
    if (conjointError) throw conjointError;
  }

  // 4. Supprimer l'image associée (optionnel)
  await deleteUploadedPhoto(personne.photo);

  // 5. Supprimer la personne
  const { error: deleteError } = await supabase
    .from("personne")
    .delete()
    .eq("id", id);

  if (deleteError) throw deleteError;

  return { message: "Personne supprimée avec succès", id };
}
