
"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallButton() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const [installed, setInstalled] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    // Détecter si l'application est déjà installée
    const mediaQuery = window.matchMedia("(display-mode: standalone)");

    const checkInstalled = () => {
      const isStandalone =
        mediaQuery.matches ||
        ("standalone" in navigator &&
          (navigator as Navigator & { standalone?: boolean }).standalone === true);

      if (isStandalone) {
        setInstalled(true);
        setDeferredPrompt(null);
      }
    };

    checkInstalled();

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();

      if (!mediaQuery.matches) {
        setDeferredPrompt(event as BeforeInstallPromptEvent);
      }
    };

    const handleInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setInstalling(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    mediaQuery.addEventListener("change", checkInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleInstalled);
      mediaQuery.removeEventListener("change", checkInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt || installing) return;

    setInstalling(true);

    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;

      if (choice.outcome === "accepted") {
        setInstalled(true);
        setDeferredPrompt(null);
      }
    } catch (error) {
      console.error("Erreur installation PWA :", error);
    } finally {
      setInstalling(false);
    }
  };

  // Ne rien afficher si déjà installé ou installation indisponible
  if (installed || !deferredPrompt) return null;

  return (
    <button
      type="button"
      onClick={handleInstall}
      disabled={installing}
      aria-label="Installer l'application Généalogie"
      className="
        inline-flex h-11 items-center justify-center gap-2
        rounded-xl border border-secondary-600
        bg-secondary px-5
        text-sm font-semibold text-(--fg-inverse)
        shadow-glow
        transition-all duration-200
        hover:bg-brand-hover
        hover:shadow-(--effect-card-shadow-hover)
        active:scale-[0.97]
        disabled:cursor-wait disabled:opacity-60
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-gold-500
      "
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M5 19h14" />
      </svg>

      {installing ? "Installation..." : "Installer l'application"}
    </button>
  );
}
