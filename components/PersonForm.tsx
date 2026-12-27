"use client";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  UserIcon,
  UsersIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/solid";
import { useRouter } from "next/navigation";
import { apiFetch, readApiError } from "@/lib/FetchAPI";
import { getAge } from "@/lib/getAge";
import type { Id, Personne } from "@/types";

interface PersonFormProps {
  initialData?: Personne | null;
  mode?: "add" | "edit";
  onSuccess?: (() => void) | null;
}

const MIN_PARENT_AGE = 20;
const MIN_AGE_DIFFERENCE = 15;

const toIdString = (id: Id | null | undefined): string | null =>
  id == null ? null : String(id);

function buildPersonIndex(personnes: Personne[]): Map<string, Personne> {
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
function isDescendantOf(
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

export default function PersonForm({
  initialData = null,
  mode = "add",
  onSuccess = null,
}: PersonFormProps) {
  const [first_name, setFirstName] = useState("");
  const [last_name, setLastName] = useState("");
  const [gender, setGender] = useState("");
  const [birth_date, setBirthDate] = useState("");
  const [birth_place, setBirthPlace] = useState("");
  const [father, setFather] = useState("");
  const [mother, setMother] = useState("");
  const [conjoint, setConjoint] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [date_deces, setDateDeces] = useState("");
  const [personnes, setPersonnes] = useState<Personne[]>([]);
  const [personsLoaded, setPersonsLoaded] = useState(false);
  const [showDateDeces, setShowDateDeces] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Initialiser le formulaire avec les données existantes
  useEffect(() => {
    if (initialData && mode === "edit") {
      /* eslint-disable react-hooks/set-state-in-effect */
      setFirstName(initialData.first_name || "");
      setLastName(initialData.last_name || "");
      setGender(initialData.gender || "");
      setBirthDate(initialData.birth_date || "");
      setBirthPlace(initialData.birth_place || "");
      setFather(toIdString(initialData.fatherId) ?? "");
      setMother(toIdString(initialData.motherId) ?? "");
      setConjoint(toIdString(initialData.conjointId) ?? "");
      setNotes(initialData.notes || "");
      const deces = initialData.date_deces || "";
      setDateDeces(deces);
      setShowDateDeces(!!deces);
      // La photo existante reste stockée côté serveur tant qu'aucun fichier n'est choisi.
      setPhoto(null);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [initialData, mode]);

  // Charger la liste des personnes
  useEffect(() => {
    let cancelled = false;
    apiFetch("/personnes")
      .then(async (res) => {
        if (!res.ok) throw new Error(await readApiError(res));
        return (await res.json()) as Personne[];
      })
      .then((data) => {
        if (!cancelled) setPersonnes(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        console.error("Erreur lors du chargement des personnes:", error);
      })
      .finally(() => {
        if (!cancelled) setPersonsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const personnesById = useMemo(() => buildPersonIndex(personnes), [personnes]);
  const currentPersonId = initialData?.id ?? null;
  const currentAge = getAge(birth_date) ?? 0;

  // Pères et mères potentiels (logique partagée, calculée une seule fois)
  const { fatherOptions, motherOptions } = useMemo(() => {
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
  }, [personnes, personnesById, currentPersonId, currentAge]);

  // Conjoints potentiels
  const conjointOptions = useMemo(() => {
    if (!gender) return [];
    const targetGender = gender === "Homme" ? "Femme" : "Homme";
    const currentIdString =
      currentPersonId != null ? String(currentPersonId) : null;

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
      if (
        p.conjointId != null &&
        String(p.conjointId) !== currentIdString
      ) {
        return false;
      }

      return true;
    });
  }, [personnes, personnesById, gender, currentPersonId]);

  const fatherIds = useMemo(
    () => new Set(fatherOptions.map((p) => String(p.id))),
    [fatherOptions]
  );
  const motherIds = useMemo(
    () => new Set(motherOptions.map((p) => String(p.id))),
    [motherOptions]
  );
  const conjointIds = useMemo(
    () => new Set(conjointOptions.map((p) => String(p.id))),
    [conjointOptions]
  );

  // Réinitialiser les relations devenues incompatibles
  useEffect(() => {
    if (!personsLoaded) return;
    /* eslint-disable react-hooks/set-state-in-effect */
    if (father && !fatherIds.has(father)) setFather("");
    if (mother && !motherIds.has(mother)) setMother("");
    if (conjoint && !conjointIds.has(conjoint)) setConjoint("");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [
    personsLoaded,
    father,
    mother,
    conjoint,
    fatherIds,
    motherIds,
    conjointIds,
  ]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("first_name", first_name);
      formData.append("last_name", last_name);
      formData.append("gender", gender);
      formData.append("birth_date", birth_date);
      formData.append("birth_place", birth_place);
      if (father) formData.append("fatherId", father);
      if (mother) formData.append("motherId", mother);
      if (conjoint) formData.append("conjointId", conjoint);
      if (photo) formData.append("photo", photo);
      formData.append("notes", notes);
      if (date_deces) formData.append("date_deces", date_deces);

      const url =
        mode === "edit" && initialData
          ? `/personnes/${initialData.id}`
          : "/personnes";
      const method = mode === "edit" ? "PUT" : "POST";

      const response = await apiFetch(url, {
        method,
        body: formData,
      });

      if (response.ok) {
        if (onSuccess) {
          onSuccess();
        } else {
          router.push("/personnes");
        }
      } else {
        throw new Error(await readApiError(response));
      }
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      const actionLabel = mode === "edit" ? "la modification" : "l'ajout";
      const details = error instanceof Error ? ` : ${error.message}` : "";
      alert(`Erreur lors de ${actionLabel}${details}`);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setGender("");
    setBirthDate("");
    setBirthPlace("");
    setFather("");
    setMother("");
    setConjoint("");
    setPhoto(null);
    setNotes("");
    setDateDeces("");
    setShowDateDeces(false);
  };

  const relationLabel = gender === "Homme" ? "femme" : "homme";

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-surface-alt rounded-xl shadow-lg p-8">
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-brand-300 mb-2">
            {mode === "edit"
              ? "Modifier une personne"
              : "Ajouter une personne"}
          </h2>
        </div>

        <h4 className="text-xl font-bold text-brand-300 mb-4 flex items-center gap-2">
          <UserIcon className="w-6 h-6 text-brand" />
          Identité
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-brand-300 font-semibold mb-1">
              Nom
            </label>
            <input
              type="text"
              value={last_name}
              onChange={(e) => setLastName(e.target.value)}
              required
              className="w-full p-2 rounded bg-surface border border-brand text-white focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
          <div>
            <label className="block text-brand-300 font-semibold mb-1">
              Prénom
            </label>
            <input
              type="text"
              value={first_name}
              onChange={(e) => setFirstName(e.target.value)}
              required
              className="w-full p-2 rounded bg-surface border border-brand text-white focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-brand-300 font-semibold mb-1">
              Date de naissance
            </label>
            <input
              type="date"
              value={birth_date}
              onChange={(e) => setBirthDate(e.target.value)}
              required
              className="w-full p-2 rounded bg-surface border border-brand text-white"
            />
          </div>
          <div>
            <label className="block text-brand-300 font-semibold mb-1">
              Lieu de naissance
            </label>
            <input
              type="text"
              value={birth_place}
              onChange={(e) => setBirthPlace(e.target.value)}
              className="w-full p-2 rounded bg-surface border border-brand text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-brand-300 font-semibold mb-1">
              Sexe
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              required
              className="w-full p-2 rounded bg-surface border border-brand text-white"
            >
              <option value="">--Choisir--</option>
              <option value="Homme">Homme</option>
              <option value="Femme">Femme</option>
            </select>
          </div>
          <div>
            <label className="block text-brand-300 font-semibold mb-1">
              Photo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              className="w-full p-2 rounded bg-surface border border-brand text-white"
            />
          </div>
        </div>

        <hr className="my-6 border-brand-700" />

        <h4 className="text-xl font-bold text-brand-300 mb-4 flex items-center gap-2">
          <UsersIcon className="w-6 h-6 text-brand" />
          Famille et relations
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-brand-300 font-semibold mb-1">
              Père
            </label>
            <select
              value={father}
              onChange={(e) => setFather(e.target.value)}
              className="w-full p-2 rounded bg-surface border border-brand text-white"
            >
              <option value="">--Aucun--</option>
              {fatherOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.last_name} {p.first_name}
                </option>
              ))}
            </select>
            {fatherOptions.length === 0 && (
              <p className="text-fg-muted text-sm mt-1">
                Aucun père potentiel disponible
              </p>
            )}
          </div>
          <div>
            <label className="block text-brand-300 font-semibold mb-1">
              Mère
            </label>
            <select
              value={mother}
              onChange={(e) => setMother(e.target.value)}
              className="w-full p-2 rounded bg-surface border border-brand text-white"
            >
              <option value="">--Aucune--</option>
              {motherOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.last_name} {p.first_name}
                </option>
              ))}
            </select>
            {motherOptions.length === 0 && (
              <p className="text-fg-muted text-sm mt-1">
                Aucune mère potentielle disponible
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-brand-300 font-semibold mb-1">
              Conjoint
            </label>
            <select
              value={conjoint}
              onChange={(e) => setConjoint(e.target.value)}
              disabled={!gender}
              className={`w-full p-2 rounded bg-surface border border-brand text-white ${
                !gender ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              <option value="">--Aucun--</option>
              {conjointOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.last_name} {p.first_name}
                </option>
              ))}
            </select>
            {gender && conjointOptions.length === 0 && (
              <p className="text-fg-muted text-sm mt-1">
                Aucun {relationLabel} disponible
              </p>
            )}
            {!gender && (
              <p className="text-fg-muted text-sm mt-1">
                Veuillez d&apos;abord sélectionner le sexe
              </p>
            )}
          </div>
          <div>
            {!showDateDeces ? (
              <div>
                <label className="block text-brand-300 font-semibold mb-1">
                  +
                </label>
                <div
                  onClick={() => setShowDateDeces(true)}
                  className="text-brand font-bold text-lg px-2 py-1 rounded hover:bg-brand-900/30 transition text-center cursor-pointer"
                >
                  Plus
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-brand-300 font-semibold mb-1">
                  Date de décès
                </label>
                <input
                  type="date"
                  value={date_deces}
                  onChange={(e) => setDateDeces(e.target.value)}
                  className="w-full p-2 rounded bg-surface border border-brand text-white"
                />
              </div>
            )}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-brand-300 font-semibold mb-1">
            Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-2 rounded bg-surface border border-brand text-white min-h-[80px] resize-vertical"
          />
        </div>

        <div className="mt-6 flex justify-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-success-400 to-brand text-fg-inverse font-bold py-2 px-8 rounded shadow-md hover:scale-105 hover:shadow-success-400 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircleIcon className="w-5 h-5 text-success-700" />
            {loading ? "Enregistrement..." : "Enregistrer"}
          </button>

          {mode === "add" && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-surface-hover text-white font-bold py-2 px-8 rounded shadow-md hover:bg-surface-raised transition"
            >
              Réinitialiser
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
