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

const FIELD_CLASS =
  "w-full min-h-11 mt-0 px-3 py-2 text-base border border-border-strong rounded-lg bg-surface-raised text-foreground placeholder:text-fg-muted focus:outline-none focus:ring-2 focus:ring-info-600 focus:border-info-600";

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
      className="fixed inset-0 bg-overlay flex items-center justify-center z-50 p-3 sm:p-4"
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
        className="bg-surface border border-border-subtle shadow-xl rounded-2xl sm:rounded-xl p-4 sm:p-6 w-full max-w-md max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh] overflow-y-auto overscroll-contain"
      >
        <h3
          id={titleId}
          className="text-lg sm:text-xl font-semibold text-brand-800 mb-4"
        >
          {title}
        </h3>
        <form
          className="space-y-4"
          onSubmit={handleSubmit}
          aria-busy={submitting}
        >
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
              className={FIELD_CLASS}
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
              className={FIELD_CLASS}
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
                className={FIELD_CLASS}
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
              className={FIELD_CLASS}
            >
              <option value="user">Utilisateur</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>
          <label className="mb-0 flex cursor-pointer items-center gap-2 text-sm font-medium text-foreground">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                onChange({ ...form, isActive: e.target.checked })
              }
              className="h-4 w-4 shrink-0 accent-brand"
            />
            Compte actif
          </label>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="w-full sm:w-auto min-h-11 px-4 py-2 rounded-lg border border-border-strong bg-transparent text-fg-soft hover:bg-surface-hover disabled:opacity-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-600"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`w-full sm:w-auto min-h-11 px-4 py-2 text-fg-inverse rounded-lg transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                isEdit
                  ? "bg-info-600 hover:bg-info-700 focus-visible:ring-info-600"
                  : "bg-success-600 hover:bg-success-700 focus-visible:ring-success-600"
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
