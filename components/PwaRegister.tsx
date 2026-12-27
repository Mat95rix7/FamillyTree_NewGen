"use client";

import { useEffect } from "react";

const SERVICE_WORKER_URL =
  process.env.NODE_ENV === "production" ? "/sw.js" : "/sw.js?dev=1";

/**
 * Enregistre le service worker de l'application pour activer les
 * fonctionnalités PWA (installation, cache des assets, page hors ligne).
 */
export default function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    let cancelled = false;

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register(
          SERVICE_WORKER_URL,
          {
            scope: "/",
            updateViaCache: "none",
          }
        );

        if (cancelled) return;

        registration.update().catch(() => undefined);
      } catch (error) {
        console.error(
          "Échec de l'enregistrement du service worker :",
          error
        );
      }
    };

    if (document.readyState === "complete") {
      void register();
    } else {
      window.addEventListener("load", register, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", register);
    };
  }, []);

  return null;
}
