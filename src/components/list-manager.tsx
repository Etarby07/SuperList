"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Plus, ListChecks, Trash2, Check } from "lucide-react";
import { useState } from "react";
import type { Lista, Usuario } from "@/lib/types";
import { supermercadoPorNombre } from "@/lib/types";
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
 * Gestor de listas: tarjetas limpias y espaciadas.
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
  onCrear: (data: {
    nombre: string;
    supermercado: string;
    compradorId: string | null;
    presupuesto: number | null;
  }) => void;
  onEliminar: (id: string) => void;
  confirmarBorrado: boolean;
}) {
  const [creando, setCreando] = useState(false);
  const [nombre, setNombre] = useState("");
  const [supermercado, setSupermercado] = useState("Mercadona");
  const [compradorId, setCompradorId] = useState<string>("nadie");
  const [presupuesto, setPresupuesto] = useState("");
  const [eliminarConfirm, setEliminarConfirm] = useState<string | null>(null);

  const { formatoPrecio } = useAjustes();
  const fmt = (n: number) => formatearPrecio(n, formatoPrecio);

  const crear = () => {
    if (!nombre.trim()) return;
    const presupuestoNum = parseFloat(presupuesto.replace(",", ".")) || 0;
    onCrear({
      nombre: nombre.trim(),
      supermercado,
      compradorId: compradorId === "nadie" ? null : compradorId,
      presupuesto: presupuestoNum > 0 ? presupuestoNum : null,
    });
    setNombre("");
    setSupermercado("Mercadona");
    setCompradorId("nadie");
    setPresupuesto("");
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
    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-soft">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
        <div className="flex items-center gap-2">
          <ListChecks
            className="w-4 h-4"
            style={{ color: "var(--accent-color)" }}
          />
          <h2 className="font-bold text-sm">Listas</h2>
          <Badge
            variant="secondary"
            className="text-[10px] h-5 bg-muted text-muted-foreground"
          >
            {listas.length}
          </Badge>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setCreando(true)}
          className="h-8 text-xs transition-all duration-200 hover:scale-105"
        >
          <Plus className="w-3.5 h-3.5 mr-1" />
          Nueva
        </Button>
      </div>

      <div className="p-2 max-h-[calc(100vh-280px)] overflow-y-auto scrollbar-custom">
        {listas.length === 0 ? (
          <div className="text-center py-12 px-4">
            <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
              <ListChecks className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">Sin listas todavía</p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              Crea una lista para empezar.
            </p>
            <Button
              size="sm"
              onClick={() => setCreando(true)}
              className="text-white shadow-soft transition-all duration-200 hover:scale-105"
              style={{ backgroundColor: "var(--accent-color)" }}
            >
              <Plus className="w-4 h-4 mr-1" />
              Crear lista
            </Button>
          </div>
        ) : (
          <ul className="space-y-2">
            <AnimatePresence initial={false}>
              {listas.map((lista) => {
                const activa = lista.id === listaActivaId;
                const sm = supermercadoPorNombre(lista.supermercado);
                return (
                  <motion.li
                    key={lista.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.18 }}
                  >
                    <div
                      className={`group relative rounded-xl border transition-all duration-200 ${
                        activa
                          ? "border-foreground/30 bg-muted/40 shadow-soft"
                          : "border-border bg-card hover:border-foreground/15 hover:shadow-soft"
                      }`}
                    >
                      <button
                        onClick={() => onSeleccionar(lista.id)}
                        className="w-full text-left p-3.5 pr-9"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1 flex items-start gap-2">
                            {activa && (
                              <Check
                                className="w-4 h-4 flex-shrink-0 mt-0.5"
                                style={{ color: "var(--accent-color)" }}
                                strokeWidth={3}
                              />
                            )}
                            <div className="min-w-0">
                              <h3 className="font-semibold text-sm truncate">
                                {lista.nombre}
                              </h3>
                              <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1.5">
                                <span
                                  className="flex items-center justify-center w-4 h-4 rounded text-white text-[9px] font-bold flex-shrink-0"
                                  style={{ backgroundColor: sm.accent }}
                                >
                                  {sm.id === "mercadona" ? "M" :
                                   sm.id === "carrefour" ? "C" :
                                   sm.id === "dia" ? "D" :
                                   sm.id === "lidl" ? "L" :
                                   sm.id === "alcampo" ? "A" :
                                   sm.id === "eroski" ? "E" :
                                   sm.id === "consum" ? "C" : "S"}
                                </span>
                                {lista.supermercado}
                              </p>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-sm font-bold tabular-nums">
                              {fmt(lista.total)}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {lista.unidades} ud.
                            </p>
                          </div>
                        </div>

                        {/* Autores */}
                        <div className="flex items-center gap-2 mt-2.5">
                          <div className="flex items-center gap-1">
                            <Avatar usuario={lista.creador} size="xs" />
                            <span className="text-[10px] text-muted-foreground">
                              {lista.creador.id === usuarioActual.id
                                ? "Tú"
                                : lista.creador.nombre}
                            </span>
                          </div>
                          {lista.comprador && (
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-muted-foreground/50">
                                →
                              </span>
                              <Avatar usuario={lista.comprador} size="xs" />
                              <span className="text-[10px] text-muted-foreground">
                                {lista.comprador.id === usuarioActual.id
                                  ? "Tú compras"
                                  : lista.comprador.nombre}
                              </span>
                            </div>
                          )}
                        </div>
                      </button>

                      <button
                        onClick={() => handleEliminar(lista.id)}
                        className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-md flex items-center justify-center transition-all duration-150 ${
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
              Crea una lista compartida. Tú ({usuarioActual.nombre}) aparecerás
              como creador.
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
                      <span
                        className="w-2 h-2 rounded-full inline-block mr-1.5"
                        style={{ backgroundColor: s.accent }}
                      />
                      {s.nombre}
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
            <div className="space-y-1.5">
              <Label htmlFor="l-presupuesto">Presupuesto (opcional, €)</Label>
              <Input
                id="l-presupuesto"
                value={presupuesto}
                onChange={(e) => setPresupuesto(e.target.value)}
                placeholder="Ej. 50"
                inputMode="decimal"
              />
              <p className="text-xs text-muted-foreground">
                Te avisaremos cuando el total lo supere.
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
              className="text-white shadow-soft transition-all duration-200 hover:scale-[1.02]"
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
