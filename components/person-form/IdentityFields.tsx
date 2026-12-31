import type { ChangeEvent } from "react";
import { User as UserIcon } from "lucide-react";

const INPUT_CLASS =
  "w-full p-2 rounded bg-surface border border-brand text-foreground focus:outline-none focus:ring-2 focus:ring-brand";
const LABEL_CLASS = "block text-brand-800 font-semibold mb-1";

interface IdentityFieldsProps {
  firstName: string;
  lastName: string;
  birthDate: string;
  birthPlace: string;
  gender: string;
  onFirstNameChange: (value: string) => void;
  onLastNameChange: (value: string) => void;
  onBirthDateChange: (value: string) => void;
  onBirthPlaceChange: (value: string) => void;
  onGenderChange: (value: string) => void;
  onPhotoChange: (file: File | null) => void;
}

export default function IdentityFields({
  firstName,
  lastName,
  birthDate,
  birthPlace,
  gender,
  onFirstNameChange,
  onLastNameChange,
  onBirthDateChange,
  onBirthPlaceChange,
  onGenderChange,
  onPhotoChange,
}: IdentityFieldsProps) {
  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    onPhotoChange(event.target.files?.[0] ?? null);
  };

  return (
    <>
      <h3 className="text-xl font-bold text-brand-700 mb-4 flex items-center gap-2">
        <UserIcon className="w-6 h-6 text-brand" aria-hidden />
        Identité
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label htmlFor="last_name" className={LABEL_CLASS}>
            Nom
          </label>
          <input
            id="last_name"
            type="text"
            value={lastName}
            onChange={(e) => onLastNameChange(e.target.value)}
            required
            className={`${INPUT_CLASS} focus:outline-none focus:ring-2 focus:ring-brand`}
          />
        </div>
        <div>
          <label htmlFor="first_name" className={LABEL_CLASS}>
            Prénom
          </label>
          <input
            id="first_name"
            type="text"
            value={firstName}
            onChange={(e) => onFirstNameChange(e.target.value)}
            required
            className={`${INPUT_CLASS} focus:outline-none focus:ring-2 focus:ring-brand`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label htmlFor="birth_date" className={LABEL_CLASS}>
            Date de naissance
          </label>
          <input
            id="birth_date"
            type="date"
            value={birthDate}
            onChange={(e) => onBirthDateChange(e.target.value)}
            required
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="birth_place" className={LABEL_CLASS}>
            Lieu de naissance
          </label>
          <input
            id="birth_place"
            type="text"
            value={birthPlace}
            onChange={(e) => onBirthPlaceChange(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label htmlFor="gender" className={LABEL_CLASS}>
            Sexe
          </label>
          <select
            id="gender"
            value={gender}
            onChange={(e) => onGenderChange(e.target.value)}
            required
            className={INPUT_CLASS}
          >
            <option value="">--Choisir--</option>
            <option value="Homme">Homme</option>
            <option value="Femme">Femme</option>
          </select>
        </div>
        <div>
          <label htmlFor="photo" className={LABEL_CLASS}>
            Photo
          </label>
          <input
            id="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            onChange={handlePhotoChange}
            className={INPUT_CLASS}
          />
        </div>
      </div>
    </>
  );
}
