"use client";

/**
 * Proveedor que aplica los ajustes de interfaz (tema, fuente, densidad,
 * color de acento) al documento mediante variables CSS y clases en <html>.
 * Se monta una sola vez en el layout.
 *
 * Exporta además dos funciones helper para que la app principal fije el
 * color de acento al del supermercado activo (aplicarAccentSupermercado)
 * y lo limpie al desmontar (limpiarAccentSupermercado).
 */

import { useEffect } from "react";
import { useAjustes, COLORES_ACENTO } from "@/lib/ajustes";

export function AjustesProvider({ children }: { children: React.ReactNode }) {
  const { tema, tamanoFuente, densidad, colorAcento } = useAjustes();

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
    document.documentElement.dataset.fuente = tamanoFuente;
  }, [tamanoFuente]);

  // Aplicar densidad.
  useEffect(() => {
    document.documentElement.dataset.densidad = densidad;
  }, [densidad]);

  // Aplicar color de acento base (lo puede sobreescribir el supermercado activo).
  useEffect(() => {
    const root = document.documentElement;
    const c = COLORES_ACENTO[colorAcento];
    // Solo aplica si no hay un supermercado activo que haya fijado su color.
    if (!root.dataset.supermercadoAccent) {
      root.style.setProperty("--accent-color", c.hex);
      root.style.setProperty("--accent-soft", c.hexSuave);
    }
  }, [colorAcento]);

  return <>{children}</>;
}

/**
 * Fija el color de acento al del supermercado activo. Se llama desde la
 * app principal al cambiar de supermercado. Tiene prioridad sobre el
 * color de acento del usuario.
 */
export function aplicarAccentSupermercado(accent: string, accentSoft: string) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.supermercadoAccent = "1";
  root.style.setProperty("--accent-color", accent);
  root.style.setProperty("--accent-soft", accentSoft);
}

/**
 * Limpia el acento fijado por el supermercado y vuelve al color de
 * acento del usuario. Se llama al desmontar el componente que fijó
 * el acento del supermercado.
 */
export function limpiarAccentSupermercado() {
  if (typeof document === "undefined") return;
  delete document.documentElement.dataset.supermercadoAccent;
}
