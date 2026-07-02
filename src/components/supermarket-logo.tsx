"use client";

import type { Supermercado } from "@/lib/types";
import { SUPERMERCADOS } from "@/lib/types";

/**
 * Logo visual de supermercado. Como no podemos descargar los logos
 * oficiales (derechos de marca), creamos un badge branded con el color
 * de identidad de cada supermercado y su inicial.
 *
 * Tamaños: "sm" (selector header), "md" (tarjetas de lista), "lg" (hero).
 */

// Iniciales para el logo circular.
const INICIALES_SUPER: Record<string, string> = {
  mercadona: "M",
  carrefour: "C",
  dia: "D",
  lidl: "L",
  alcampo: "A",
  eroski: "E",
  consum: "C",
  soysuper: "S",
};

export function SupermarketLogo({
  supermercado,
  size = "md",
  showName = false,
}: {
  supermercado: Supermercado;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
}) {
  const tamanos: Record<string, { box: string; text: string; icon: string }> = {
    sm: { box: "w-7 h-7 rounded-lg", text: "text-[11px]", icon: "w-3.5 h-3.5" },
    md: { box: "w-10 h-10 rounded-xl", text: "text-[13px]", icon: "w-5 h-5" },
    lg: { box: "w-14 h-14 rounded-2xl", text: "text-base", icon: "w-7 h-7" },
  };

  const t = tamanos[size];
  const inicial = INICIALES_SUPER[supermercado.id] ?? "S";

  return (
    <div className="flex items-center gap-2 min-w-0">
      <div
        className={`${t.box} flex items-center justify-center text-white font-bold flex-shrink-0 shadow-xs-saas`}
        style={{ backgroundColor: supermercado.accent }}
      >
        <span className={size === "lg" ? "text-lg font-bold" : "text-sm font-bold"}>
          {inicial}
        </span>
      </div>
      {showName && (
        <span className={`${t.text} font-medium truncate`}>
          {supermercado.nombre}
        </span>
      )}
    </div>
  );
}

/**
 * Grid de logos de todos los supermercados para mostrar visualmente
 * dónde se puede comprar. Se usa en la pantalla de bienvenida.
 */
export function SupermercadosGrid() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {SUPERMERCADOS.slice(0, 7).map((s) => (
        <div
          key={s.id}
          className="flex items-center gap-2 bg-card border border-border rounded-full pl-1.5 pr-3 py-1.5 shadow-xs-saas"
        >
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0"
            style={{ backgroundColor: s.accent }}
          >
            {INICIALES_SUPER[s.id] ?? "S"}
          </div>
          <span className="text-[12px] font-medium text-foreground/70">
            {s.nombre}
          </span>
        </div>
      ))}
    </div>
  );
}
