"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
  PackageX,
  Sparkles,
} from "lucide-react";
import type { Producto } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

/**
 * Panel lateral con la lista de la compra.
 * Muestra los productos añadidos, control de cantidades y subtotal.
 */
export function ShoppingList({
  carrito,
  total,
  onCambiar,
  onQuitar,
  onVaciar,
}: {
  carrito: Producto[];
  total: number;
  onCambiar: (id: string, delta: number) => void;
  onQuitar: (id: string) => void;
  onVaciar: () => void;
}) {
  const vacio = carrito.length === 0;

  return (
    <div className="flex flex-col h-full bg-white border border-stone-200 rounded-2xl overflow-hidden">
      {/* Cabecera */}
      <div className="flex items-center justify-between px-4 py-3 bg-stone-50 border-b border-stone-200">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-emerald-600" />
          <h2 className="font-semibold text-stone-800">Mi lista</h2>
          {carrito.length > 0 && (
            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
              {carrito.reduce((s, c) => s + c.cantidad, 0)} ud.
            </Badge>
          )}
        </div>
        {carrito.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onVaciar}
            className="text-stone-400 hover:text-red-600 hover:bg-red-50 h-8 text-xs"
          >
            Vaciar
          </Button>
        )}
      </div>

      {/* Lista */}
      <ScrollArea className="flex-1 min-h-0">
        {vacio ? (
          <div className="flex flex-col items-center justify-center h-full px-6 py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mb-3">
              <PackageX className="w-7 h-7 text-stone-400" />
            </div>
            <p className="font-medium text-stone-600">Tu lista está vacía</p>
            <p className="text-sm text-stone-400 mt-1 max-w-[220px]">
              Busca un producto o usa el Modo Libre para añadirlo manualmente.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-stone-100">
            <AnimatePresence initial={false}>
              {carrito.map((item) => (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex gap-3 p-3"
                >
                  {/* Imagen / placeholder */}
                  <div className="w-14 h-14 rounded-lg bg-stone-50 border border-stone-100 flex-shrink-0 overflow-hidden flex items-center justify-center">
                    {item.imagen ? (
                      <img
                        src={item.imagen}
                        alt={item.nombre}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Sparkles className="w-5 h-5 text-amber-400" />
                    )}
                  </div>

                  {/* Datos */}
                  <div className="flex-1 min-w-0">
                    {item.marca && (
                      <p className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wide truncate">
                        {item.marca}
                      </p>
                    )}
                    <p className="text-sm text-stone-800 leading-tight line-clamp-2">
                      {item.nombre}
                    </p>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {item.supermercado}
                    </p>

                    {/* Controles */}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7 rounded-full"
                          onClick={() => onCambiar(item.id, -1)}
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-6 text-center text-sm font-semibold">
                          {item.cantidad}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7 rounded-full"
                          onClick={() => onCambiar(item.id, 1)}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-stone-900">
                          {(item.precio * item.cantidad)
                            .toFixed(2)
                            .replace(".", ",")}
                          €
                        </span>
                        <button
                          onClick={() => onQuitar(item.id)}
                          className="text-stone-300 hover:text-red-500 transition-colors p-1"
                          aria-label="Quitar producto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </ScrollArea>

      {/* Subtotal */}
      {!vacio && (
        <div className="px-4 py-3 bg-stone-50 border-t border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-stone-500">Subtotal</span>
            <span className="text-lg font-bold text-stone-900">
              {total.toFixed(2).replace(".", ",")}€
            </span>
          </div>
          <Separator className="my-2" />
          <p className="text-xs text-stone-400">
            El total final se calcula en la barra inferior.
          </p>
        </div>
      )}
    </div>
  );
}
