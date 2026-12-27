"use client";

import { useOffline } from "next/offline";

export default function OfflineBanner() {
  const isOffline = useOffline();

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2 rounded-full border border-warning-400/40 bg-surface-deep/95 px-4 py-2 text-sm font-semibold text-warning-300 shadow-lg backdrop-blur"
    >
      Hors ligne — certaines données peuvent être indisponibles
    </div>
  );
}
