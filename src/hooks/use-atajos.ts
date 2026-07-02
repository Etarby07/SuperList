"use client";

import { useEffect } from "react";

/**
 * Hook para registrar atajos de teclado globales.
 *
 * Ejemplos de combinaciones:
 *  - "mod+k" → Cmd+K (Mac) / Ctrl+K (Win/Linux)
 *  - "/" → foco al buscador
 *  - "escape" → cerrar diálogos
 *
 * Uso:
 *   useAtajos({
 *     "mod+k": () => abrirBuscador(),
 *     "/": (e) => { e.preventDefault(); abrirBuscador(); },
 *     "escape": () => cerrarDialogo(),
 *   });
 */

type ManejadorAtajo = (evento: KeyboardEvent) => void;

export function useAtajos(atajos: Record<string, ManejadorAtajo>) {
  useEffect(() => {
    const manejador = (e: KeyboardEvent) => {
      // No interferir cuando se escribe en inputs (excepto Escape).
      const target = e.target as HTMLElement;
      const escribiendo =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      const partes = Object.keys(atajos);
      for (const combo of partes) {
        const partesCombo = combo.toLowerCase().split("+");
        const tecla = partesCombo[partesCombo.length - 1];
        const requiereMod = partesCombo.includes("mod"); // cmd o ctrl
        const requiereShift = partesCombo.includes("shift");
        const requiereAlt = partesCombo.includes("alt");

        const modPresionado = e.metaKey || e.ctrlKey;
        const coincideMod = requiereMod ? modPresionado : true;
        const coincideShift = requiereShift ? e.shiftKey : !e.shiftKey || requiereMod;
        const coincideAlt = requiereAlt ? e.altKey : true;

        // Para tecla, comparar con e.key en minúsculas.
        if (
          e.key.toLowerCase() === tecla &&
          coincideMod &&
          coincideShift &&
          coincideAlt
        ) {
          // Si es "escape" o "mod+k", siempre se permite.
          // Para "/" u otros, no interferir mientras se escribe.
          if (escribiendo && tecla !== "escape" && !requiereMod) continue;
          e.preventDefault();
          atajos[combo](e);
          return;
        }
      }
    };

    window.addEventListener("keydown", manejador);
    return () => window.removeEventListener("keydown", manejador);
  }, [atajos]);
}
