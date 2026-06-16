"use client";

import { motion } from "framer-motion";
import { Plus, Check, Store } from "lucide-react";
import { useState } from "react";
import { useAjustes, formatearPrecio } from "@/lib/ajustes";
import type { RespuestaBusqueda } from "@/lib/types";

type ProductoBusqueda = RespuestaBusqueda["productos"][number];

/**
 * Tarjeta de producto: diseño limpio, imagen grande, precio destacado
 * y botón de añadir circular para feedback táctil claro.
 */
export function ProductCard({
  producto,
  enCarrito,
  onAdd,
}: {
  producto: ProductoBusqueda;
  enCarrito: boolean;
  onAdd: () => void;
}) {
  const [added, setAdded] = useState(false);
  const { mostrarImagenes, formatoPrecio } = useAjustes();

  const handleAdd = () => {
    onAdd();
    setAdded(true);
    if (navigator.vibrate) navigator.vibrate(30);
    setTimeout(() => setAdded(false), 1100);
  };

  const formatear = (n: number) =>
    formatoPrecio === "coma"
      ? `${n.toFixed(2).replace(".", ",")}€`
      : `${n.toFixed(2)}€`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.18 }}
      className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-soft-lg hover:border-foreground/15 transition-all duration-200 flex flex-col"
    >
      {/* Imagen */}
      {mostrarImagenes && (
        <div className="relative aspect-square bg-muted/40 flex items-center justify-center p-5 overflow-hidden">
          {producto.imagen ? (
            <img
              src={producto.imagen}
              alt={producto.nombre}
              className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
              loading="lazy"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="text-muted-foreground/40">
              <Store className="w-10 h-10" />
            </div>
          )}
          {/* Botón añadir circular flotante */}
          <button
            onClick={handleAdd}
            className={`absolute bottom-3 right-3 w-11 h-11 rounded-full flex items-center justify-center shadow-soft-lg transition-all duration-200 active:scale-90 ${
              added || enCarrito
                ? "text-white"
                : "bg-white text-foreground hover:scale-110"
            }`}
            style={
              added || enCarrito
                ? { backgroundColor: "var(--accent-color)" }
                : undefined
            }
            aria-label="Añadir producto"
          >
            {added ? (
              <Check className="w-5 h-5" strokeWidth={3} />
            ) : (
              <Plus className="w-5 h-5" strokeWidth={2.5} />
            )}
          </button>
        </div>
      )}

      {/* Contenido */}
      <div className="flex-1 flex flex-col p-3.5 gap-1">
        {producto.marca && (
          <span
            className="text-[11px] font-semibold uppercase tracking-wide truncate"
            style={{ color: "var(--accent-color)" }}
          >
            {producto.marca}
          </span>
        )}
        <h3 className="text-sm font-medium leading-snug line-clamp-2 flex-1">
          {producto.nombre}
        </h3>
        {producto.precioUnitario && (
          <p className="text-xs text-muted-foreground">
            {producto.precioUnitario}
          </p>
        )}
        <p className="text-lg font-bold mt-0.5 tabular-nums">
          {formatear(producto.precio)}
        </p>
      </div>
    </motion.div>
  );
}
