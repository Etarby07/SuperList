"use client";

import { useEffect, useState } from "react";

/**
 * Hook de debouncing. Devuelve el valor tras `delay` ms sin cambios.
 * Útil para no lanzar una petición de scraping por cada tecla pulsada.
 */
export function useDebounce<T>(value: T, delay = 500): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return debounced;
}
