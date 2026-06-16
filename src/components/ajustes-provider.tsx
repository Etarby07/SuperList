"use client";

/**
 * Proveedor que aplica los ajustes de interfaz (tema, fuente, densidad,
 * color de acento) al documento mediante variables CSS y clases en <html>.
 * Se monta una sola vez en el layout.
 */

import { useEffect } from "react";
import { useAjustes, COLORES_ACENTO } from "@/lib/ajustes";

export function AjustesProvider({ children }: { children: React.ReactNode }) {
  const {
    tema,
    tamanoFuente,
    densidad,
    colorAcento,
  } = useAjustes();

  // Aplicar tema (claro/oscuro/sistema).
  useEffect(() => {
    const root = document.documentElement;
    const aplicar = () => {
      const prefiereOscuro = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      const esOscuro =
        tema === "oscuro" || (tema === "sistema" && prefiereOscuro);
      root.classList.toggle("dark", esOscuro);
    };
    aplicar();
    if (tema === "sistema") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", aplicar);
      return () => mq.removeEventListener("change", aplicar);
    }
  }, [tema]);

  // Aplicar tamaño de fuente.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.fuente = tamanoFuente;
  }, [tamanoFuente]);

  // Aplicar densidad.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.densidad = densidad;
  }, [densidad]);

  // Aplicar color de acento.
  useEffect(() => {
    const root = document.documentElement;
    const c = COLORES_ACENTO[colorAcento];
    root.style.setProperty("--accent-color", c.hex);
    root.style.setProperty("--accent-soft", c.hexSuave);
  }, [colorAcento]);

  return <>{children}</>;
}
