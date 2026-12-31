"use client";

import { useCallback, useRef } from "react";
import { CheckCircle, X } from "lucide-react";
import { useDialogA11y } from "@/hooks/useDialogA11y";

export type SuccessModalType = "connexion" | "inscription";

interface SuccessModalProps {
  showModal: boolean;
  setShowModal: (open: boolean) => void;
  type: SuccessModalType;
}

const TITLES: Record<SuccessModalType, string> = {
  connexion: "Connexion réussie!",
  inscription: "Inscription réussie!",
};

const MESSAGES: Record<SuccessModalType, [string, string]> = {
  connexion: ["Bienvenue ! ", "Vous êtes bien connecté à votre compte."],
  inscription: [
    "Félicitations ! ",
    "Votre inscription a été effectuée avec succès.",
  ],
};

const SuccessModal = ({ showModal, setShowModal, type }: SuccessModalProps) => {
  const message = MESSAGES[type];
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setShowModal(false), [setShowModal]);
  useDialogA11y(showModal, close, dialogRef, closeButtonRef);

  if (!showModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay animate-in fade-in duration-200"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-modal-title"
        tabIndex={-1}
        className="relative w-[90%] max-w-sm sm:max-w-md p-1 overflow-hidden !bg-gradient-to-b from-surface-light to-gold-50 rounded-lg shadow-lg border border-gold-100 animate-in fade-in zoom-in-95 duration-200"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={close}
          aria-label="Fermer la fenêtre"
          className="absolute top-3 right-3 z-10 rounded-full p-1 !bg-transparent text-fg-muted hover:bg-surface-hover hover:text-foreground transition-colors"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>

        <div className="text-center space-y-4 pt-8 px-6">
          <h2
            id="success-modal-title"
            className="text-2xl font-bold text-brand-800"
          >
            {TITLES[type] || "Opération réussie!"}
          </h2>
          <p className="text-fg-soft text-base leading-relaxed">
            {message?.[0]} <br />
            {message?.[1]}
          </p>
        </div>

        <div className="relative">
          <div
            className="absolute -top-24 -left-24 w-48 h-48 bg-gold-100 rounded-full opacity-20 animate-pulse"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -right-24 w-48 h-48 bg-gold-100 rounded-full opacity-20 animate-pulse"
            aria-hidden="true"
          />

          <div className="relative p-6">
            {/* Conteneur de l'icône avec animation personnalisée */}
            <div className="flex items-center justify-center" aria-hidden="true">
              <div className="bg-gold-100 p-4 rounded-full shadow-lg transform animate-[bounce_2s_ease-in-out_infinite]">
                <CheckCircle className="h-12 w-12 text-gold-600" aria-hidden="true" />
              </div>
            </div>

            {/* Barre de progression animée (purement décorative) */}
            <div
              aria-hidden="true"
              className="w-full h-2 bg-surface-muted rounded-full mt-6 overflow-hidden border border-border-subtle"
            >
              <div
                className="h-full bg-gradient-to-r from-gold-400 to-gold-600 rounded-full ease-in-out"
                style={{
                  width: showModal ? "100%" : "0%",
                  transition: "width 3s linear",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;
