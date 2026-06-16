"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
  PackageX,
  Sparkles,
  UserCheck,
  ChevronDown,
} from "lucide-react";
import { useState } from "react";
import type { Lista, Usuario, ItemLista } from "@/lib/types";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAjustes, formatearPrecio } from "@/lib/ajustes";

/**
 * Panel de la lista de la compra.
 * Muestra los items con el avatar de quién los añadió, control de
 * cantidades, y selector de quién hará la compra.
 */
export function ShoppingList({
  lista,
  usuarios,
  usuarioActual,
  onCambiarCantidad,
  onQuitar,
  onVaciar,
  onAsignarComprador,
  confirmarBorrado,
}: {
  lista: Lista;
  usuarios: Usuario[];
  usuarioActual: Usuario;
  onCambiarCantidad: (id: string, delta: number) => void;
  onQuitar: (id: string) => void;
  onVaciar: () => void;
  onAsignarComprador: (usuarioId: string | null) => void;
  confirmarBorrado: boolean;
}) {
  const { mostrarImagenes, formatoPrecio } = useAjustes();
  const [vaciarConfirm, setVaciarConfirm] = useState(false);
  const items = lista.items;
  const vacio = items.length === 0;

  // Agrupar items por autor para mostrar quién añadió qué.
  const porAutor = items.reduce<Record<string, ItemLista[]>>((acc, it) => {
    (acc[it.addedById] ??= []).push(it);
    return acc;
  }, {});
  const autores = Object.entries(porAutor).sort((a, b) =>
    a[1][0].createdAt.localeCompare(b[1][0].createdAt)
  );

  const handleVaciar = () => {
    if (confirmarBorrado && !vaciarConfirm) {
      setVaciarConfirm(true);
      setTimeout(() => setVaciarConfirm(false), 3000);
      return;
    }
    onVaciar();
    setVaciarConfirm(false);
  };

  return (
    <div className="flex flex-col h-full bg-card border border-border rounded-2xl overflow-hidden">
      {/* Cabecera */}
      <div className="flex items-center justify-between px-4 py-3 bg-muted/40 border-b border-border">
        <div className="flex items-center gap-2 min-w-0">
          <ShoppingCart className="w-5 h-5 flex-shrink-0" style={{ color: "var(--accent-color)" }} />
          <h2 className="font-semibold truncate">{lista.nombre}</h2>
        </div>
        {items.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleVaciar}
            className={`h-8 text-xs flex-shrink-0 ${
              vaciarConfirm
                ? "text-red-600 bg-red-50"
                : "text-muted-foreground hover:text-red-600 hover:bg-red-50"
            }`}
          >
            {vaciarConfirm ? "¿Seguro?" : "Vaciar"}
          </Button>
        )}
      </div>

      {/* Metadatos: creador + comprador */}
      <div className="px-4 py-3 border-b border-border bg-muted/20 space-y-2.5">
        {/* Quién hizo la lista */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">Lista de</span>
          <div className="flex items-center gap-1.5 min-w-0">
            <Avatar usuario={lista.creador} size="xs" />
            <span className="text-xs font-medium truncate">{lista.creador.nombre}</span>
          </div>
        </div>

        {/* Quién hará la compra (editable) */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5" />
            Compra
          </span>
          <Select
            value={lista.compradorId ?? "nadie"}
            onValueChange={(v) => onAsignarComprador(v === "nadie" ? null : v)}
          >
            <SelectTrigger className="h-8 w-auto min-w-[140px] max-w-[200px] text-xs gap-1.5">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="nadie">Sin asignar</SelectItem>
              {usuarios.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.emoji} {u.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Lista de items */}
      <ScrollArea className="flex-1 min-h-0 scrollbar-custom">
        {vacio ? (
          <div className="flex flex-col items-center justify-center h-full px-6 py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
              <PackageX className="w-7 h-7 text-muted-foreground" />
            </div>
            <p className="font-medium">Lista vacía</p>
            <p className="text-sm text-muted-foreground mt-1 max-w-[220px]">
              Busca un producto o usa el Modo Libre para añadirlo.
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-3">
            {autores.map(([autorId, itemsAutor]) => {
              const autor = itemsAutor[0].addedBy;
              return (
                <div key={autorId}>
                  {/* Cabecera del autor */}
                  <div className="flex items-center gap-1.5 px-2 py-1.5 sticky top-0 bg-card z-10">
                    <Avatar usuario={autor} size="xs" />
                    <span className="text-xs font-semibold text-muted-foreground">
                      {autor.id === usuarioActual.id ? "Tú" : autor.nombre}
                    </span>
                    <Badge variant="secondary" className="text-[10px] h-4">
                      {itemsAutor.reduce((s, i) => s + i.cantidad, 0)}
                    </Badge>
                  </div>
                  <ul className="divide-y divide-border rounded-lg overflow-hidden border border-border/50">
                    <AnimatePresence initial={false}>
                      {itemsAutor.map((item) => (
                        <motion.li
                          key={item.id}
                          layout
                          initial={{ opacity: 0, x: 15 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -15, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="flex gap-2.5 p-2.5 bg-card hover:bg-muted/30 transition-colors"
                        >
                          {/* Imagen */}
                          {mostrarImagenes && (
                            <div className="w-12 h-12 rounded-lg bg-muted/40 border border-border/50 flex-shrink-0 overflow-hidden flex items-center justify-center">
                              {item.imagen ? (
                                <img
                                  src={item.imagen}
                                  alt={item.nombre}
                                  className="w-full h-full object-contain"
                                />
                              ) : item.origen === "manual" ? (
                                <Sparkles className="w-4 h-4 text-amber-500" />
                              ) : null}
                            </div>
                          )}

                          {/* Datos */}
                          <div className="flex-1 min-w-0">
                            {item.marca && (
                              <p className="text-[11px] font-semibold uppercase tracking-wide truncate" style={{ color: "var(--accent-color)" }}>
                                {item.marca}
                              </p>
                            )}
                            <p className="text-sm leading-tight line-clamp-2">
                              {item.nombre}
                            </p>

                            {/* Controles */}
                            <div className="flex items-center justify-between mt-1.5">
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-6 w-6 rounded-full"
                                  onClick={() => onCambiarCantidad(item.id, -1)}
                                >
                                  <Minus className="w-3 h-3" />
                                </Button>
                                <span className="w-5 text-center text-sm font-semibold">
                                  {item.cantidad}
                                </span>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-6 w-6 rounded-full"
                                  onClick={() => onCambiarCantidad(item.id, 1)}
                                >
                                  <Plus className="w-3 h-3" />
                                </Button>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-bold">
                                  {formatearPrecio(item.precio * item.cantidad, formatoPrecio)}
                                </span>
                                <button
                                  onClick={() => onQuitar(item.id)}
                                  className="text-muted-foreground/50 hover:text-red-500 transition-colors p-0.5"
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
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* Subtotal */}
      {!vacio && (
        <div className="px-4 py-3 bg-muted/40 border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-muted-foreground block">Subtotal</span>
              <span className="text-xl font-bold">
                {formatearPrecio(lista.total, formatoPrecio)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs text-muted-foreground block">
                {lista.unidades} {lista.unidades === 1 ? "unidad" : "unidades"}
              </span>
              <Badge variant="secondary" className="mt-0.5">
                {lista.supermercado}
              </Badge>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
