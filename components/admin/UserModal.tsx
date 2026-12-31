"use client";

import { useId, useRef, type FormEvent } from "react";
import { useDialogA11y } from "@/hooks/useDialogA11y";

export interface UserFormState {
  username: string;
  email: string;
  password: string;
  role: string;
  isActive: boolean;
}

export const EMPTY_USER_FORM: UserFormState = {
  username: "",
  email: "",
  password: "",
  role: "user",
  isActive: true,
};

interface UserModalProps {
  mode: "create" | "edit";
  form: UserFormState;
  onChange: (form: UserFormState) => void;
  onSubmit: () => void | Promise<void>;
  onCancel: () => void;
  submitting?: boolean;
}

export default function UserModal({
  mode,
  form,
  onChange,
  onSubmit,
  onCancel,
  submitting = false,
}: UserModalProps) {
  const isEdit = mode === "edit";
  const title = isEdit ? "Modifier l'utilisateur" : "Créer un utilisateur";
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useDialogA11y(true, onCancel, dialogRef, firstFieldRef);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void onSubmit();
  };

  return (
    <div
      className="fixed inset-0 bg-overlay flex items-center justify-center z-50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="bg-surface border border-border-subtle shadow-xl rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
      >
        <h3 id={titleId} className="text-lg font-semibold text-brand-800 mb-4">
          {title}
        </h3>
        <form className="space-y-4" onSubmit={handleSubmit} aria-busy={submitting}>
          <div>
            <label htmlFor="user-modal-username" className="sr-only">
              Nom d&apos;utilisateur
            </label>
            <input
              ref={firstFieldRef}
              id="user-modal-username"
              type="text"
              placeholder="Nom d'utilisateur"
              autoComplete="username"
              value={form.username}
              onChange={(e) => onChange({ ...form, username: e.target.value })}
              className="w-full p-2 border border-border-strong rounded-lg bg-surface-raised text-foreground"
              required
            />
          </div>
          <div>
            <label htmlFor="user-modal-email" className="sr-only">
              Email
            </label>
            <input
              id="user-modal-email"
              type="email"
              placeholder="Email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => onChange({ ...form, email: e.target.value })}
              className="w-full p-2 border border-border-strong rounded-lg bg-surface-raised text-foreground"
              required
            />
          </div>
          {!isEdit && (
            <div>
              <label htmlFor="user-modal-password" className="sr-only">
                Mot de passe
              </label>
              <input
                id="user-modal-password"
                type="password"
                placeholder="Mot de passe"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => onChange({ ...form, password: e.target.value })}
                className="w-full p-2 border border-border-strong rounded-lg bg-surface-raised text-foreground"
                required
              />
              <p className="text-xs text-fg-muted mt-1">
                8 caractères minimum, une majuscule et un chiffre.
              </p>
            </div>
          )}
          <div>
            <label htmlFor="user-modal-role" className="sr-only">
              Rôle
            </label>
            <select
              id="user-modal-role"
              value={form.role}
              onChange={(e) => onChange({ ...form, role: e.target.value })}
              className="w-full p-2 border border-border-strong rounded-lg bg-surface-raised text-foreground"
            >
              <option value="user">Utilisateur</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                onChange({ ...form, isActive: e.target.checked })
              }
              className="mr-2"
            />
            Compte actif
          </label>
          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="px-4 py-2 rounded-lg border border-border-strong !bg-transparent text-fg-soft hover:bg-surface-hover disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-4 py-2 text-fg-inverse rounded-lg disabled:opacity-50 ${
                isEdit
                  ? "bg-info-600 hover:bg-info-700"
                  : "bg-success-600 hover:bg-success-700"
              }`}
            >
              {submitting
                ? "Enregistrement..."
                : isEdit
                  ? "Sauvegarder"
                  : "Créer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
