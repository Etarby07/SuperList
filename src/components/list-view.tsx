"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  ShoppingCart,
  PackageX,
  UserCheck,
  Store,
  RotateCcw,
  Trash2,
  CheckCircle2,
  Circle,
  Printer,
  Sparkles,
} from "lucide-react";
import { useMemo } from "react";
import type { Lista, Usuario, ItemLista } from "@/lib/types";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAjustes, formatearPrecio } from "@/lib/ajustes";
import { PresupuestoBarra } from "@/components/presupuesto-barra";

/**
 * Modo Vista: presentación cómoda y ordenada de la lista de la compra,
 * ideal para visualizar y para ir tachando productos mientras se compra.
 *
 * - Agrupa los productos por autor.
 * - Cada producto tiene un checkbox grande para tacharlo (estado "comprado").
 * - Muestra el progreso (X de Y comprados).
 * - Permite imprimir, desmarcar todo y eliminar.
 */
export function ListView({
  lista,
  usuarios,
  usuarioActual,
  onToggleComprado,
  onQuitar,
  onDesmarcarTodo,
  onAsignarComprador,
}: {
  lista: Lista;
  usuarios: Usuario[];
  usuarioActual: Usuario;
  onToggleComprado: (id: string, comprado: boolean) => void;
  onQuitar: (id: string) => void;
  onDesmarcarTodo: () => void;
  onAsignarComprador: (usuarioId: string | null) => void;
}) {
  const { formatoPrecio, mostrarImagenes } = useAjustes();
  const items = lista.items;

  // Progreso de compra.
  const comprados = items.filter((i) => i.comprado).length;
  const total = items.length;
  const progreso = total > 0 ? Math.round((comprados / total) * 100) : 0;
  const totalPendiente = items
    .filter((i) => !i.comprado)
    .reduce((s, i) => s + i.precio * i.cantidad, 0);
  const totalComprado = items
    .filter((i) => i.comprado)
    .reduce((s, i) => s + i.precio * i.cantidad, 0);

  // Agrupar por autor.
  const porAutor = useMemo(() => {
    const grupos: Record<string, { autor: Usuario; items: ItemLista[] }> = {};
    for (const it of items) {
      (grupos[it.addedById] ??= {
        autor: it.addedBy,
        items: [],
      }).items.push(it);
    }
    return Object.values(grupos).sort((a, b) =>
      a.items[0].createdAt.localeCompare(b.items[0].createdAt)
    );
  }, [items]);

  const imprimir = () => window.print();

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <PackageX className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-lg">Lista vacía</h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-xs">
          Cambia al <span className="font-medium" style={{ color: "var(--accent-color)" }}>Modo Edición</span> para
          buscar y añadir productos a esta lista.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Cabecera tipo recibo */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden print:border-0">
        {/* Banda superior de color */}
        <div
          className="h-2"
          style={{ backgroundColor: "var(--accent-color)" }}
        />

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <h2 className="text-2xl font-bold tracking-tight">
                {lista.nombre}
              </h2>
              <div className="flex items-center gap-3 mt-1.5 text-sm text-muted-foreground flex-wrap">
                <span className="flex items-center gap-1">
                  <Store className="w-3.5 h-3.5" />
                  {lista.supermercado}
                </span>
                <span className="flex items-center gap-1">
                  <Avatar usuario={lista.creador} size="xs" />
                  Creada por {lista.creador.nombre}
                </span>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={imprimir}
              className="print:hidden"
            >
              <Printer className="w-3.5 h-3.5 mr-1.5" />
              Imprimir
            </Button>
          </div>

          {/* Asignación de comprador */}
          <div className="mt-4 flex items-center gap-2 flex-wrap print:hidden">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              Quién compra:
            </span>
            <Select
              value={lista.compradorId ?? "nadie"}
              onValueChange={(v) =>
                onAsignarComprador(v === "nadie" ? null : v)
              }
            >
              <SelectTrigger className="h-8 w-auto min-w-[160px] text-xs">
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
            {lista.comprador && (
              <Badge variant="secondary" className="text-xs">
                <Avatar usuario={lista.comprador} size="xs" />
                <span className="ml-1">{lista.comprador.nombre}</span>
              </Badge>
            )}
          </div>

          {/* Barra de progreso */}
          <div className="mt-5 print:hidden">
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="font-medium">
                {comprados} de {total} productos
              </span>
              <span
                className="font-bold"
                style={{ color: "var(--accent-color)" }}
              >
                {progreso}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-muted overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: "var(--accent-color)" }}
                initial={{ width: 0 }}
                animate={{ width: `${progreso}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* Barra de presupuesto (si la lista tiene uno fijado) */}
          <div className="mt-4 -mx-5 -mb-1 print:hidden">
            <PresupuestoBarra total={lista.total} presupuesto={lista.presupuesto} />
          </div>

          {/* Totales */}
          <div className="grid grid-cols-3 gap-3 mt-5">
            <TotalBox
              label="Pendiente"
              valor={formatearPrecio(totalPendiente, formatoPrecio)}
              color="text-foreground"
            />
            <TotalBox
              label="En el carrito"
              valor={formatearPrecio(totalComprado, formatoPrecio)}
              color="var(--accent-color)"
            />
            <TotalBox
              label="Total"
              valor={formatearPrecio(lista.total, formatoPrecio)}
              color="text-foreground"
              bold
            />
          </div>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="flex items-center gap-2 print:hidden">
        <Button
          variant="outline"
          size="sm"
          onClick={onDesmarcarTodo}
          disabled={comprados === 0}
          className="text-muted-foreground"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
          Desmarcar todo
        </Button>
      </div>

      {/* Listado agrupado por autor */}
      <div className="space-y-5">
        {porAutor.map(({ autor, items: itemsAutor }) => {
          const autorComprados = itemsAutor.filter((i) => i.comprado).length;
          return (
            <motion.div
              key={autor.id}
              layout
              className="bg-card border border-border rounded-2xl overflow-hidden print:border-0 print:shadow-none"
            >
              {/* Cabecera del autor */}
              <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-muted/40 border-b border-border">
                <div className="flex items-center gap-2 min-w-0">
                  <Avatar usuario={autor} size="sm" />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">
                      {autor.id === usuarioActual.id ? "Tú" : autor.nombre}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {autorComprados}/{itemsAutor.length} comprados
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {itemsAutor.reduce((s, i) => s + i.cantidad, 0)} ud.
                </Badge>
              </div>

              {/* Items */}
              <ul className="divide-y divide-border">
                <AnimatePresence initial={false}>
                  {itemsAutor.map((item) => (
                    <motion.li
                      key={item.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, height: 0 }}
                      className={`group flex items-center gap-3 px-4 sm:px-5 py-3 transition-colors ${
                        item.comprado ? "bg-muted/20" : "hover:bg-muted/30"
                      }`}
                    >
                      {/* Checkbox grande */}
                      <button
                        onClick={() => onToggleComprado(item.id, !item.comprado)}
                        className="flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all print:hidden"
                        style={{
                          borderColor: item.comprado
                            ? "var(--accent-color)"
                            : "var(--border)",
                          backgroundColor: item.comprado
                            ? "var(--accent-color)"
                            : "transparent",
                        }}
                        aria-label={
                          item.comprado
                            ? "Marcar como pendiente"
                            : "Marcar como comprado"
                        }
                      >
                        <AnimatePresence>
                          {item.comprado && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                            >
                              <Check className="w-4 h-4 text-white" strokeWidth={3} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </button>

                      {/* Imagen (opcional) */}
                      {mostrarImagenes && item.imagen && (
                        <div className="w-11 h-11 rounded-lg bg-muted/40 border border-border/50 flex-shrink-0 overflow-hidden flex items-center justify-center print:hidden">
                          <img
                            src={item.imagen}
                            alt={item.nombre}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}

                      {/* Datos */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2">
                          {item.marca && (
                            <span
                              className="text-[11px] font-semibold uppercase tracking-wide"
                              style={{ color: "var(--accent-color)" }}
                            >
                              {item.marca}
                            </span>
                          )}
                          {item.origen === "manual" && (
                            <Sparkles className="w-3 h-3 text-amber-500 flex-shrink-0" />
                          )}
                        </div>
                        <p
                          className={`text-sm leading-tight ${
                            item.comprado
                              ? "line-through text-muted-foreground"
                              : ""
                          }`}
                        >
                          {item.nombre}
                        </p>
                        {item.cantidad > 1 && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {item.cantidad} unidades
                            {item.precioUnitario && ` · ${item.precioUnitario}`}
                          </p>
                        )}
                      </div>

                      {/* Precio */}
                      <div className="text-right flex-shrink-0">
                        <p
                          className={`text-sm font-bold ${
                            item.comprado ? "text-muted-foreground" : ""
                          }`}
                        >
                          {formatearPrecio(
                            item.precio * item.cantidad,
                            formatoPrecio
                          )}
                        </p>
                      </div>

                      {/* Eliminar (hover) */}
                      <button
                        onClick={() => onQuitar(item.id)}
                        className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground/40 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 print:hidden"
                        aria-label="Eliminar producto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </motion.div>
          );
        })}
      </div>

      {/* Resumen final (estilo recibo) */}
      <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 print:shadow-none">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-muted-foreground">
            Productos pendientes
          </span>
          <span className="font-medium">
            {total - comprados} · {formatearPrecio(totalPendiente, formatoPrecio)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm mb-3">
          <span className="text-muted-foreground">
            Productos en el carrito
          </span>
          <span className="font-medium" style={{ color: "var(--accent-color)" }}>
            {comprados} · {formatearPrecio(totalComprado, formatoPrecio)}
          </span>
        </div>
        <Separator />
        <div className="flex items-center justify-between mt-3">
          <span className="font-semibold">Total de la lista</span>
          <span className="text-2xl font-bold">
            {formatearPrecio(lista.total, formatoPrecio)}
          </span>
        </div>
        {progreso === 100 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium text-white"
            style={{ backgroundColor: "var(--accent-color)" }}
          >
            <CheckCircle2 className="w-4 h-4" />
            ¡Lista completada!
          </motion.div>
        )}
      </div>
    </div>
  );
}

function TotalBox({
  label,
  valor,
  color,
  bold,
}: {
  label: string;
  valor: string;
  color: string;
  bold?: boolean;
}) {
  return (
    <div className="text-center">
      <p className="text-[11px] text-muted-foreground uppercase tracking-wide mb-0.5">
        {label}
      </p>
      <p
        className={`${bold ? "text-lg" : "text-base"} font-bold`}
        style={{ color }}
      >
        {valor}
      </p>
    </div>
  );
}
