"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  ListChecks,
  Trash2,
  Calendar,
  ShoppingCart,
  Check,
} from "lucide-react";
import { useState } from "react";
import type { Lista, Usuario } from "@/lib/types";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SUPERMERCADOS } from "@/lib/types";
import { formatearPrecio, useAjustes } from "@/lib/ajustes";

/**
 * Gestor de listas: permite crear, seleccionar y eliminar listas.
 * Cada lista muestra quién la creó, quién la comprará, total y unidades.
 */
export function ListManager({
  listas,
  usuarioActual,
  listaActivaId,
  onSeleccionar,
  onCrear,
  onEliminar,
  confirmarBorrado,
}: {
  listas: Lista[];
  usuarioActual: Usuario;
  listaActivaId: string | null;
  onSeleccionar: (id: string) => void;
  onCrear: (data: { nombre: string; supermercado: string; compradorId: string | null }) => void;
  onEliminar: (id: string) => void;
  confirmarBorrado: boolean;
}) {
  const [creando, setCreando] = useState(false);
  const [nombre, setNombre] = useState("");
  const [supermercado, setSupermercado] = useState("Mercadona");
  const [compradorId, setCompradorId] = useState<string>("nadie");
  const [eliminarConfirm, setEliminarConfirm] = useState<string | null>(null);

  const { formatoPrecio } = useAjustes();

  const crear = () => {
    if (!nombre.trim()) return;
    onCrear({
      nombre: nombre.trim(),
      supermercado,
      compradorId: compradorId === "nadie" ? null : compradorId,
    });
    setNombre("");
    setSupermercado("Mercadona");
    setCompradorId("nadie");
    setCreando(false);
  };

  const handleEliminar = (id: string) => {
    if (confirmarBorrado && eliminarConfirm !== id) {
      setEliminarConfirm(id);
      setTimeout(() => setEliminarConfirm(null), 3000);
      return;
    }
    onEliminar(id);
    setEliminarConfirm(null);
  };

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-muted/40 border-b border-border">
        <div className="flex items-center gap-2">
          <ListChecks className="w-5 h-5" style={{ color: "var(--accent-color)" }} />
          <h2 className="font-semibold">Listas</h2>
          <Badge variant="secondary">{listas.length}</Badge>
        </div>
        <Button size="sm" variant="outline" onClick={() => setCreando(true)} className="h-8">
          <Plus className="w-4 h-4 mr-1" />
          Nueva
        </Button>
      </div>

      <div className="p-2 max-h-[calc(100vh-280px)] overflow-y-auto scrollbar-custom">
        {listas.length === 0 ? (
          <div className="text-center py-10 px-4">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-2">
              <ListChecks className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">No hay listas todavía</p>
            <p className="text-xs text-muted-foreground mt-1">
              Crea una lista para empezar a añadir productos.
            </p>
            <Button
              size="sm"
              onClick={() => setCreando(true)}
              className="mt-3 text-white"
              style={{ backgroundColor: "var(--accent-color)" }}
            >
              <Plus className="w-4 h-4 mr-1" />
              Crear lista
            </Button>
          </div>
        ) : (
          <ul className="space-y-1.5">
            <AnimatePresence initial={false}>
              {listas.map((lista) => {
                const activa = lista.id === listaActivaId;
                return (
                  <motion.li
                    key={lista.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <div
                      className={`group relative rounded-xl border transition-all ${
                        activa
                          ? "border-foreground/30 bg-muted/40 shadow-sm"
                          : "border-border hover:border-foreground/20 hover:bg-muted/20"
                      }`}
                    >
                      <button
                        onClick={() => onSeleccionar(lista.id)}
                        className="w-full text-left p-3 pr-9"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              {activa && (
                                <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--accent-color)" }} />
                              )}
                              <h3 className="font-semibold text-sm truncate">
                                {lista.nombre}
                              </h3>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                              <ShoppingCart className="w-3 h-3" />
                              {lista.supermercado}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-sm font-bold">
                              {formatearPrecio(lista.total, formatoPrecio)}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {lista.unidades} ud.
                            </p>
                          </div>
                        </div>

                        {/* Autores: creador + comprador */}
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-1">
                            <Avatar usuario={lista.creador} size="xs" />
                            <span className="text-[11px] text-muted-foreground">
                              {lista.creador.id === usuarioActual.id
                                ? "Tú"
                                : lista.creador.nombre}
                            </span>
                          </div>
                          {lista.comprador && (
                            <div className="flex items-center gap-1">
                              <span className="text-[11px] text-muted-foreground">→</span>
                              <Avatar usuario={lista.comprador} size="xs" />
                              <span className="text-[11px] text-muted-foreground">
                                {lista.comprador.id === usuarioActual.id
                                  ? "Tú compras"
                                  : `Compra ${lista.comprador.nombre}`}
                              </span>
                            </div>
                          )}
                        </div>
                      </button>

                      {/* Botón eliminar */}
                      <button
                        onClick={() => handleEliminar(lista.id)}
                        className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                          eliminarConfirm === lista.id
                            ? "bg-red-500 text-white opacity-100"
                            : "bg-muted text-muted-foreground opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500"
                        }`}
                        aria-label="Eliminar lista"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {/* Diálogo crear lista */}
      <Dialog open={creando} onOpenChange={(o) => !o && setCreando(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nueva lista de la compra</DialogTitle>
            <DialogDescription>
              Crea una lista que podrá ver y editar cualquier usuario. Tú
              ({usuarioActual.nombre}) aparecerás como creador.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="l-nombre">Nombre de la lista</Label>
              <Input
                id="l-nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Compra semanal"
                maxLength={60}
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && crear()}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Supermercado</Label>
              <Select value={supermercado} onValueChange={setSupermercado}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUPERMERCADOS.map((s) => (
                    <SelectItem key={s.id} value={s.nombre}>
                      {s.emoji} {s.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>¿Quién hará la compra? (opcional)</Label>
              <Select value={compradorId} onValueChange={setCompradorId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nadie">Sin asignar</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Podrás asignarlo o cambiarlo más tarde desde la lista.
              </p>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setCreando(false)}>
              Cancelar
            </Button>
            <Button
              onClick={crear}
              disabled={!nombre.trim()}
              className="text-white"
              style={{ backgroundColor: "var(--accent-color)" }}
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Crear lista
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
