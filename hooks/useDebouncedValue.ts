"use client";

import { useEffect, useState } from "react";

/** Retourne une valeur retardée (utile pour éviter un fetch à chaque frappe). */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
