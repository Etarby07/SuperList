"use client";

import { motion } from "framer-motion";
import { Plus, Check, Store, ExternalLink } from "lucide-react";
import { useState } from "react";
import type { Producto } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Tarjeta de producto mostrada en los resultados de búsqueda.
 * Muestra imagen, marca, nombre, precio y botón de añadir.
 */
export function ProductCard({
  producto,
  enCarrito,
  onAdd,
}: {
  producto: Omit<Producto, "cantidad" | "origen">;
  enCarrito: boolean;
  onAdd: () => void;
}) {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAdd();
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className="group bg-white border border-stone-200 rounded-2xl overflow-hidden hover:shadow-md hover:border-emerald-300 transition-all flex flex-col"
    >
      {/* Imagen */}
      <div className="relative aspect-square bg-stone-50 flex items-center justify-center p-4 overflow-hidden">
        {producto.imagen ? (
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <div className="text-stone-300">
            <Store className="w-10 h-10" />
          </div>
        )}
        {producto.origen === "manual" && (
          <Badge className="absolute top-2 left-2 bg-amber-100 text-amber-700 hover:bg-amber-100">
            Manual
          </Badge>
        )}
      </div>

      {/* Contenido */}
      <div className="flex-1 flex flex-col p-3 gap-2">
        {producto.marca && (
          <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wide truncate">
            {producto.marca}
          </span>
        )}
        <h3 className="text-sm font-medium text-stone-800 leading-snug line-clamp-2 flex-1">
          {producto.nombre}
        </h3>

        {producto.precioUnitario && (
          <p className="text-xs text-stone-400">{producto.precioUnitario}</p>
        )}

        <div className="flex items-end justify-between mt-1">
          <div>
            <span className="text-lg font-bold text-stone-900">
              {producto.precio.toFixed(2).replace(".", ",")}€
            </span>
          </div>
          {producto.url && (
            <a
              href={producto.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-400 hover:text-emerald-600 transition-colors p-1"
              title="Ver en Soysuper"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <Button
          onClick={handleAdd}
          size="sm"
          className={`w-full mt-1 ${
            added || enCarrito
              ? "bg-emerald-600 hover:bg-emerald-600 text-white"
              : "bg-stone-900 hover:bg-stone-800 text-white"
          }`}
        >
          {added ? (
            <>
              <Check className="w-4 h-4 mr-1" /> Añadido
            </>
          ) : enCarrito ? (
            <>
              <Plus className="w-4 h-4 mr-1" /> Añadir otro
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 mr-1" /> Añadir
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
}
