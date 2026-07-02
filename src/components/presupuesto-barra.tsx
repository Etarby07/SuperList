"use client";

import { motion } from "framer-motion";
import { Wallet, AlertTriangle } from "lucide-react";
import { useAjustes, formatearPrecio } from "@/lib/ajustes";

/**
 * Barra de presupuesto: muestra el progreso del gasto respecto al
 * presupuesto fijado en la lista. Cambia de color al acercarse y al
 * superarlo (verde → ámbar → rojo). Ligera: solo un div con un width.
 */
export function PresupuestoBarra({
  total,
  presupuesto,
}: {
  total: number;
  presupuesto: number | null;
}) {
  const { formatoPrecio } = useAjustes();

  if (!presupuesto || presupuesto <= 0) return null;

  const porcentaje = Math.min(100, (total / presupuesto) * 100);
  const superado = total > presupuesto;
  const cerca = porcentaje >= 85 && !superado;

  // Color según estado.
  const color = superado ? "#dc2626" : cerca ? "#d97706" : "var(--accent-color)";
  const colorSuave = superado
    ? "#fee2e2"
    : cerca
    ? "#fef3c7"
    : "var(--accent-soft)";

  const restante = presupuesto - total;

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="px-5 py-3 border-b border-border"
      style={{ backgroundColor: colorSuave }}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          {superado ? (
            <AlertTriangle className="w-3.5 h-3.5" style={{ color }} strokeWidth={2} />
          ) : (
            <Wallet className="w-3.5 h-3.5" style={{ color }} strokeWidth={1.75} />
          )}
          <span className="text-[12px] font-medium" style={{ color }}>
            {superado
              ? `Presupuesto superado`
              : `Presupuesto ${formatearPrecio(presupuesto, formatoPrecio)}`}
          </span>
        </div>
        <span className="text-[12px] font-semibold tabular-nums" style={{ color }}>
          {superado
            ? `+${formatearPrecio(Math.abs(restante), formatoPrecio)}`
            : `${formatearPrecio(restante, formatoPrecio)} restante`}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-white/50 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${porcentaje}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>
    </motion.div>
  );
}
