"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch, readApiError } from "@/lib/FetchAPI";

interface UseApiResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

/**
 * Charge une ressource via `/api` en gérant chargement, erreur et annulation
 * des requêtes obsolètes.
 */
export function useApi<T>(path: string | null): UseApiResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(path));
  const [error, setError] = useState<string | null>(null);
  const [reloadIndex, setReloadIndex] = useState(0);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!path) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    /* eslint-enable react-hooks/set-state-in-effect */

    apiFetch(path)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await readApiError(response));
        }
        return (await response.json()) as T;
      })
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("Erreur chargement API:", err);
        setError(err instanceof Error ? err.message : "Erreur inconnue");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [path, reloadIndex]);

  const reload = useCallback(() => setReloadIndex((index) => index + 1), []);

  return { data, loading, error, reload };
}
