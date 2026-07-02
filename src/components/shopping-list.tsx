"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
  PackageX,
  UserCheck,
} from "lucide-react";
import { useState } from "react";
import type { Lista, Usuario, ItemLista } from "@/lib/types";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAjustes, formatearPrecio } from "@/lib/ajustes";
import { supermercadoPorNombre } from "@/lib/types";
import { PresupuestoBarra } from "@/components/presupuesto-barra";

/**
 * Ticket de compra: diseño limpio tipo recibo moderno.
 * Líneas alineadas con tabular-nums, controles minimalistas.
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
  const sm = supermercadoPorNombre(lista.supermercado);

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

  const fmt = (n: number) => formatearPrecio(n, formatoPrecio);

  return (
    <div className="flex flex-col h-full bg-card border border-border rounded-2xl overflow-hidden shadow-soft">
      {/* Cabecera */}
      <div className="px-5 py-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ShoppingCart
              className="w-4 h-4"
              style={{ color: "var(--accent-color)" }}
            />
            <h2 className="font-bold">Tu cesta</h2>
          </div>
          <Badge
            variant="outline"
            className={`text-[10px] ${sm.chip} border`}
          >
            {sm.emoji} {lista.supermercado}
          </Badge>
        </div>

        {/* Creador + comprador */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
            <Avatar usuario={lista.creador} size="xs" />
            <span className="truncate">
              {lista.creador.id === usuarioActual.id
                ? "Tú"
                : lista.creador.nombre}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-muted-foreground" />
            <Select
              value={lista.compradorId ?? "nadie"}
              onValueChange={(v) =>
                onAsignarComprador(v === "nadie" ? null : v)
              }
            >
              <SelectTrigger className="h-7 w-auto min-w-[120px] max-w-[160px] text-xs gap-1 border-border">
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
      </div>

      {/* Barra de presupuesto (si la lista tiene uno fijado) */}
      <PresupuestoBarra total={lista.total} presupuesto={lista.presupuesto} />

      {/* Items */}
      <ScrollArea className="flex-1 min-h-0 scrollbar-custom">
        {vacio ? (
          <div className="flex flex-col items-center justify-center h-full px-6 py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-3">
              <PackageX className="w-7 h-7 text-muted-foreground" />
            </div>
            <p className="font-medium">Cesta vacía</p>
            <p className="text-sm text-muted-foreground mt-1 max-w-[220px]">
              Busca un producto o usa el Modo Libre para añadirlo.
            </p>
          </div>
        ) : (
          <div className="p-3 space-y-4">
            <div className="flex justify-end px-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleVaciar}
                className={`h-7 text-xs transition-all duration-200 ${
                  vaciarConfirm
                    ? "text-red-600 bg-red-50"
                    : "text-muted-foreground hover:text-red-600 hover:bg-red-50"
                }`}
              >
                <Trash2 className="w-3 h-3 mr-1" />
                {vaciarConfirm ? "¿Seguro?" : "Vaciar"}
              </Button>
            </div>

            {autores.map(([autorId, itemsAutor]) => {
              const autor = itemsAutor[0].addedBy;
              return (
                <div key={autorId}>
                  {/* Cabecera de autor */}
                  <div className="flex items-center gap-1.5 px-2 py-1.5">
                    <Avatar usuario={autor} size="xs" />
                    <span className="text-xs font-semibold text-muted-foreground">
                      {autor.id === usuarioActual.id ? "Tú" : autor.nombre}
                    </span>
                    <Badge
                      variant="secondary"
                      className="text-[10px] h-4 bg-muted text-muted-foreground"
                    >
                      {itemsAutor.reduce((s, i) => s + i.cantidad, 0)}
                    </Badge>
                  </div>

                  {/* Items */}
                  <div className="rounded-xl overflow-hidden border border-border">
                    <AnimatePresence initial={false}>
                      {itemsAutor.map((item, idx) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.18 }}
                          className={`group flex items-center gap-3 px-3 py-3 bg-card hover:bg-muted/40 transition-colors duration-150 ${
                            idx !== itemsAutor.length - 1
                              ? "border-b border-border"
                              : ""
                          }`}
                        >
                          {/* Control de cantidad minimalista */}
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              onClick={() => onCambiarCantidad(item.id, -1)}
                              className="w-7 h-7 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground active:scale-90 transition-all duration-150"
                              aria-label="Restar"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-sm font-bold tabular-nums">
                              {item.cantidad}
                            </span>
                            <button
                              onClick={() => onCambiarCantidad(item.id, 1)}
                              className="w-7 h-7 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground active:scale-90 transition-all duration-150"
                              aria-label="Sumar"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Imagen opcional */}
                          {mostrarImagenes && item.imagen && (
                            <div className="w-9 h-9 rounded-lg bg-muted/40 border border-border flex-shrink-0 overflow-hidden flex items-center justify-center">
                              <img
                                src={item.imagen}
                                alt={item.nombre}
                                className="w-full h-full object-contain"
                              />
                            </div>
                          )}

                          {/* Datos */}
                          <div className="flex-1 min-w-0">
                            {item.marca && (
                              <p
                                className="text-[10px] font-semibold uppercase tracking-wide truncate"
                                style={{ color: "var(--accent-color)" }}
                              >
                                {item.marca}
                              </p>
                            )}
                            <p className="text-sm leading-tight line-clamp-1">
                              {item.nombre}
                            </p>
                            {item.cantidad > 1 && item.precio > 0 && (
                              <p className="text-[11px] text-muted-foreground">
                                {fmt(item.precio)} c/u
                              </p>
                            )}
                          </div>

                          {/* Total por item */}
                          <div className="text-right flex-shrink-0">
                            <p className="text-sm font-bold tabular-nums">
                              {fmt(item.precio * item.cantidad)}
                            </p>
                          </div>

                          {/* Basura sutil */}
                          <button
                            onClick={() => onQuitar(item.id)}
                            className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground/40 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all duration-150"
                            aria-label="Quitar producto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* Total gigante */}
      {!vacio && (
        <div
          className="px-5 py-4 border-t border-border"
          style={{ backgroundColor: "var(--accent-soft)" }}
        >
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                Total
              </p>
              <p className="text-3xl font-bold leading-none tabular-nums">
                {fmt(lista.total)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">
                {lista.unidades}{" "}
                {lista.unidades === 1 ? "unidad" : "unidades"}
              </p>
              {lista.comprador && (
                <div className="flex items-center gap-1 justify-end mt-1">
                  <Avatar usuario={lista.comprador} size="xs" />
                  <span className="text-[11px] text-muted-foreground">
                    compra {lista.comprador.nombre}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
