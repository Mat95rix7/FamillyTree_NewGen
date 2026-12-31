import { Users as UsersIcon } from "lucide-react";
import type { Personne } from "@/types";

const INPUT_CLASS =
  "w-full p-2 rounded bg-surface border border-brand text-foreground focus:outline-none focus:ring-2 focus:ring-brand";
const LABEL_CLASS = "block text-brand-800 font-semibold mb-1";

interface RelationFieldsProps {
  gender: string;
  father: string;
  mother: string;
  conjoint: string;
  dateDeces: string;
  showDateDeces: boolean;
  fatherOptions: Personne[];
  motherOptions: Personne[];
  conjointOptions: Personne[];
  onFatherChange: (value: string) => void;
  onMotherChange: (value: string) => void;
  onConjointChange: (value: string) => void;
  onDateDecesChange: (value: string) => void;
  onShowDateDeces: () => void;
}

function PersonSelect({
  id,
  label,
  value,
  emptyLabel,
  options,
  onChange,
  disabled = false,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  emptyLabel: string;
  options: Personne[];
  onChange: (value: string) => void;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={`${INPUT_CLASS} ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        <option value="">{emptyLabel}</option>
        {options.map((p) => (
          <option key={p.id} value={p.id}>
            {p.last_name} {p.first_name}
          </option>
        ))}
      </select>
      {hint && <p className="text-fg-muted text-sm mt-1">{hint}</p>}
    </div>
  );
}

export default function RelationFields({
  gender,
  father,
  mother,
  conjoint,
  dateDeces,
  showDateDeces,
  fatherOptions,
  motherOptions,
  conjointOptions,
  onFatherChange,
  onMotherChange,
  onConjointChange,
  onDateDecesChange,
  onShowDateDeces,
}: RelationFieldsProps) {
  const relationLabel = gender === "Homme" ? "femme" : "homme";

  return (
    <>
      <hr className="my-6 border-border" />

      <h3 className="text-xl font-bold text-brand-700 mb-4 flex items-center gap-2">
        <UsersIcon className="w-6 h-6 text-brand" aria-hidden />
        Famille et relations
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <PersonSelect
          id="fatherId"
          label="Père"
          value={father}
          emptyLabel="--Aucun--"
          options={fatherOptions}
          onChange={onFatherChange}
          hint={
            fatherOptions.length === 0
              ? "Aucun père potentiel disponible"
              : undefined
          }
        />
        <PersonSelect
          id="motherId"
          label="Mère"
          value={mother}
          emptyLabel="--Aucune--"
          options={motherOptions}
          onChange={onMotherChange}
          hint={
            motherOptions.length === 0
              ? "Aucune mère potentielle disponible"
              : undefined
          }
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <PersonSelect
          id="conjointId"
          label="Conjoint"
          value={conjoint}
          emptyLabel="--Aucun--"
          options={conjointOptions}
          onChange={onConjointChange}
          disabled={!gender}
          hint={
            !gender
              ? "Veuillez d'abord sélectionner le sexe"
              : conjointOptions.length === 0
                ? `Aucun ${relationLabel} disponible`
                : undefined
          }
        />
        <div>
          {!showDateDeces ? (
            <div>
              <span className={LABEL_CLASS} aria-hidden="true">
                +
              </span>
              <button
                type="button"
                onClick={onShowDateDeces}
                aria-label="Ajouter la date de décès"
                className="w-full bg-transparent text-brand-700 font-bold text-lg px-2 py-1 rounded hover:bg-brand-50 transition text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                Plus
              </button>
            </div>
          ) : (
            <div>
              <label htmlFor="date_deces" className={LABEL_CLASS}>
                Date de décès
              </label>
              <input
                id="date_deces"
                type="date"
                value={dateDeces}
                onChange={(e) => onDateDecesChange(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
