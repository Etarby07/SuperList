"use client";

import { motion } from "framer-motion";
import { Plus, Check, Store, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAjustes } from "@/lib/ajustes";
import type { RespuestaBusqueda } from "@/lib/types";

type ProductoBusqueda = RespuestaBusqueda["productos"][number];

/**
 * Tarjeta de producto mostrada en los resultados de búsqueda.
 * Respeta los ajustes (mostrar imágenes, densidad, formato de precio).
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
    // Vibración en móvil si está activada.
    if (navigator.vibrate) navigator.vibrate(30);
    setTimeout(() => setAdded(false), 1200);
  };

  const formatear = (n: number) =>
    formatoPrecio === "coma" ? `${n.toFixed(2).replace(".", ",")}€` : `${n.toFixed(2)}€`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-md hover:border-foreground/20 transition-all flex flex-col"
    >
      {/* Imagen */}
      {mostrarImagenes && (
        <div className="relative aspect-square bg-muted/30 flex items-center justify-center p-4 overflow-hidden">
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
            <div className="text-muted-foreground/40">
              <Store className="w-10 h-10" />
            </div>
          )}
        </div>
      )}

      {/* Contenido */}
      <div className="flex-1 flex flex-col p-3 gap-1.5">
        {producto.marca && (
          <span
            className="text-xs font-semibold uppercase tracking-wide truncate"
            style={{ color: "var(--accent-color)" }}
          >
            {producto.marca}
          </span>
        )}
        <h3 className="text-sm font-medium leading-snug line-clamp-2 flex-1">
          {producto.nombre}
        </h3>

        {producto.precioUnitario && (
          <p className="text-xs text-muted-foreground">{producto.precioUnitario}</p>
        )}

        <div className="flex items-end justify-between mt-1">
          <span className="text-lg font-bold">
            {formatear(producto.precio)}
          </span>
          {producto.url && (
            <a
              href={producto.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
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
              ? "text-white"
              : "bg-foreground hover:bg-foreground/90 text-background"
          }`}
          style={
            added || enCarrito
              ? { backgroundColor: "var(--accent-color)" }
              : undefined
          }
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
