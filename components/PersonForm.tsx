"use client";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { CheckCircle as CheckCircleIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { apiFetch, readApiError } from "@/lib/FetchAPI";
import { getAge } from "@/lib/utils";
import type { Personne } from "@/types";
import IdentityFields from "@/components/person-form/IdentityFields";
import RelationFields from "@/components/person-form/RelationFields";
import {
  buildPersonIndex,
  getConjointOptions,
  getParentOptions,
  toIdString,
} from "@/components/person-form/personFormOptions";

interface PersonFormProps {
  initialData?: Personne | null;
  mode?: "add" | "edit";
  onSuccess?: (() => void) | null;
  /** Liste préchargée côté serveur pour éviter un aller-retour API. */
  personnes?: Personne[] | null;
}

export default function PersonForm({
  initialData = null,
  mode = "add",
  onSuccess = null,
  personnes: initialPersonnes = null,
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
  const [personnes, setPersonnes] = useState<Personne[]>(
    initialPersonnes ?? []
  );
  const [personsLoaded, setPersonsLoaded] = useState(Boolean(initialPersonnes));
  const [showDateDeces, setShowDateDeces] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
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

  // Charger la liste des personnes (sauf si fournie par le serveur)
  useEffect(() => {
    if (initialPersonnes) return;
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
  }, [initialPersonnes]);

  const personnesById = useMemo(() => buildPersonIndex(personnes), [personnes]);
  const currentPersonId = initialData?.id ?? null;
  const currentAge = getAge(birth_date) ?? 0;

  const { fatherOptions, motherOptions } = useMemo(
    () =>
      getParentOptions(personnes, personnesById, currentPersonId, currentAge),
    [personnes, personnesById, currentPersonId, currentAge]
  );

  const conjointOptions = useMemo(
    () =>
      getConjointOptions(personnes, personnesById, gender, currentPersonId),
    [personnes, personnesById, gender, currentPersonId]
  );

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
    setSubmitError("");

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
          router.refresh();
        }
      } else {
        throw new Error(await readApiError(response));
      }
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      const actionLabel = mode === "edit" ? "la modification" : "l'ajout";
      const details = error instanceof Error ? ` : ${error.message}` : "";
      setSubmitError(`Erreur lors de ${actionLabel}${details}`);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    formRef.current?.reset();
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
    setSubmitError("");
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-surface-alt rounded-xl shadow-lg p-8">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        encType="multipart/form-data"
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-brand-700 mb-2">
            {mode === "edit"
              ? "Modifier une personne"
              : "Ajouter une personne"}
          </h2>
        </div>

        <IdentityFields
          firstName={first_name}
          lastName={last_name}
          birthDate={birth_date}
          birthPlace={birth_place}
          gender={gender}
          onFirstNameChange={setFirstName}
          onLastNameChange={setLastName}
          onBirthDateChange={setBirthDate}
          onBirthPlaceChange={setBirthPlace}
          onGenderChange={setGender}
          onPhotoChange={setPhoto}
        />

        <RelationFields
          gender={gender}
          father={father}
          mother={mother}
          conjoint={conjoint}
          dateDeces={date_deces}
          showDateDeces={showDateDeces}
          fatherOptions={fatherOptions}
          motherOptions={motherOptions}
          conjointOptions={conjointOptions}
          onFatherChange={setFather}
          onMotherChange={setMother}
          onConjointChange={setConjoint}
          onDateDecesChange={setDateDeces}
          onShowDateDeces={() => setShowDateDeces(true)}
        />

        <div className="mb-4">
          <label
            htmlFor="notes"
            className="block text-brand-800 font-semibold mb-1"
          >
            Notes
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-2 rounded bg-surface border border-brand text-foreground min-h-[80px] resize-vertical"
          />
        </div>

        {submitError && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-danger-500/50 bg-danger-100 px-4 py-3 text-center text-sm font-semibold text-danger-700"
          >
            {submitError}
          </div>
        )}

        <div className="mt-6 flex justify-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-success-600 to-success-700 text-fg-inverse font-bold py-2 px-8 rounded shadow-md hover:scale-105 hover:from-success-700 hover:to-success-700 hover:shadow-success-700/40 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircleIcon className="w-5 h-5 text-fg-inverse" aria-hidden />
            {loading ? "Enregistrement..." : "Enregistrer"}
          </button>

          {mode === "add" && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-surface-hover text-foreground border border-border-strong font-bold py-2 px-8 rounded shadow-md hover:bg-surface-raised transition"
            >
              Réinitialiser
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
