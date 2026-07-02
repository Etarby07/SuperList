"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Pencil,
  Settings,
  Users,
  ShoppingBag,
  ArrowRight,
  Trash2,
  Grid3x3,
} from "lucide-react";
import type { Usuario, Lista } from "@/lib/types";
import { CATEGORIAS } from "@/lib/types";
import { Avatar } from "@/components/avatar";
import { SupermercadosGrid } from "@/components/supermarket-logo";
import { UserEditorDialog } from "@/components/user-editor-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { formatearPrecio, useAjustes } from "@/lib/ajustes";

/**
 * Pantalla de bienvenida: diseño minimalista y espacioso.
 * Tarjetas grandes con mucho aire, tipografía refinada.
 */
export function WelcomeScreen({
  onSelect,
  onAbrirAjustes,
}: {
  onSelect: (u: Usuario) => void;
  onAbrirAjustes: () => void;
}) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [listas, setListas] = useState<Lista[]>([]);
  const [cargando, setCargando] = useState(true);
  const [editorAbierto, setEditorAbierto] = useState(false);
  const [editando, setEditando] = useState<Usuario | null>(null);
  const [aperturaId, setAperturaId] = useState(0);
  const { toast } = useToast();
  const { formatoPrecio } = useAjustes();

  const cargar = useCallback(async () => {
    try {
      const [rU, rL] = await Promise.all([
        fetch("/api/usuarios", { cache: "no-store" }),
        fetch("/api/listas", { cache: "no-store" }),
      ]);
      const dU = await rU.json();
      const dL = await rL.json();
      if (dU.ok) setUsuarios(dU.usuarios);
      if (dL.ok) setListas(dL.listas);
    } catch {
      /* ignore */
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const nuevoUsuario = () => {
    setEditando(null);
    setAperturaId((n) => n + 1);
    setEditorAbierto(true);
  };

  const editarUsuario = (u: Usuario) => {
    setEditando(u);
    setAperturaId((n) => n + 1);
    setEditorAbierto(true);
  };

  const guardar = async (data: {
    nombre: string;
    emoji: string;
    foto: string | null;
    color: string;
  }) => {
    try {
      const res = await fetch(
        editando ? `/api/usuarios/${editando.id}` : "/api/usuarios",
        {
          method: editando ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      );
      const json = await res.json();
      if (json.ok) {
        setEditorAbierto(false);
        await cargar();
        toast({
          title: editando ? "Usuario actualizado" : "Usuario creado",
          description: data.nombre,
        });
      } else {
        toast({
          title: "Error",
          description: json.error ?? "No se pudo guardar.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
        variant: "destructive",
      });
    }
  };

  const eliminar = async (id: string) => {
    if (
      !confirm("¿Eliminar este usuario? Se borrarán sus listas y productos.")
    )
      return;
    try {
      const res = await fetch(`/api/usuarios/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.ok) {
        setEditorAbierto(false);
        await cargar();
        toast({ title: "Usuario eliminado" });
      }
    } catch {
      toast({
        title: "Error",
        description: "No se pudo eliminar.",
        variant: "destructive",
      });
    }
  };

  const totalListas = listas.length;
  const totalItems = listas.reduce((s, l) => s + l.items.length, 0);
  const totalGasto = listas.reduce(
    (s, l) => s + l.items.reduce((si, i) => si + i.precio * i.cantidad, 0),
    0
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar minimalista */}
      <div className="flex justify-between items-center px-5 sm:px-8 py-5 max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <span
            className="flex items-center justify-center w-8 h-8 rounded-lg text-white shadow-soft"
            style={{ backgroundColor: "var(--accent-color)" }}
          >
            <ShoppingBag className="w-4 h-4" />
          </span>
          <span className="font-bold text-lg tracking-tight">SuperList</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onAbrirAjustes}
          className="text-muted-foreground"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {/* Hero centrado */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 sm:px-8 pb-12 -mt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mb-12"
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              duration: 0.6,
              type: "spring",
              bounce: 0.4,
              delay: 0.1,
            }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl text-white mb-6 shadow-soft-lg"
            style={{
              backgroundColor: "var(--accent-color)",
            }}
          >
            <ShoppingBag className="w-10 h-10" strokeWidth={2.2} />
          </motion.div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-4">
            Tu lista,
            <br />
            <span style={{ color: "var(--accent-color)" }}>
              más inteligente
            </span>
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-md mx-auto">
            Crea listas de la compra compartidas con precios reales de
            Soysuper. Colabora, asigna y ahorra.
          </p>
        </motion.div>

        {/* Métricas inline */}
        {totalListas > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="flex items-center gap-8 mb-12 text-center"
          >
            <div>
              <p className="text-2xl font-bold tabular-nums">{totalListas}</p>
              <p className="text-xs text-muted-foreground">
                {totalListas === 1 ? "lista" : "listas"}
              </p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div>
              <p className="text-2xl font-bold tabular-nums">{totalItems}</p>
              <p className="text-xs text-muted-foreground">
                {totalItems === 1 ? "producto" : "productos"}
              </p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div>
              <p className="text-2xl font-bold tabular-nums">
                {formatearPrecio(totalGasto, formatoPrecio)}
              </p>
              <p className="text-xs text-muted-foreground">en total</p>
            </div>
          </motion.div>
        )}

        {/* Selector de usuario */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="w-full max-w-3xl"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <Users className="w-4 h-4" />
              Elige tu perfil
            </h2>
            {usuarios.length > 0 && (
              <Button
                onClick={nuevoUsuario}
                size="sm"
                variant="ghost"
                className="h-8 text-muted-foreground hover:text-foreground"
              >
                <Plus className="w-4 h-4 mr-1" />
                Nuevo
              </Button>
            )}
          </div>

          {cargando ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-32 bg-card border border-border rounded-2xl animate-pulse"
                />
              ))}
            </div>
          ) : usuarios.length === 0 ? (
            <div className="text-center py-16 bg-card border border-border rounded-3xl shadow-soft">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: "var(--accent-soft)" }}
              >
                <Users
                  className="w-8 h-8"
                  style={{ color: "var(--accent-color)" }}
                />
              </div>
              <h3 className="font-semibold text-lg mb-1">
                Crea el primer usuario
              </h3>
              <p className="text-sm text-muted-foreground mb-5 max-w-xs mx-auto">
                Empieza añadiendo las personas que harán la compra en casa.
              </p>
              <Button
                onClick={nuevoUsuario}
                className="text-white shadow-soft"
                style={{ backgroundColor: "var(--accent-color)" }}
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Crear usuario
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {usuarios.map((u, i) => (
                <motion.button
                  key={u.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.4 + i * 0.05 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelect(u)}
                  className="group relative bg-card border border-border rounded-2xl p-6 hover:border-foreground/20 hover:shadow-soft-lg transition-all duration-200 text-center"
                >
                  <div className="flex justify-center mb-3">
                    <Avatar usuario={u} size="lg" />
                  </div>
                  <span className="font-semibold block truncate">
                    {u.nombre}
                  </span>
                  <span
                    className="text-xs mt-1.5 flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    style={{ color: "var(--accent-color)" }}
                  >
                    Entrar <ArrowRight className="w-3 h-3" />
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      editarUsuario(u);
                    }}
                    className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-background/80 backdrop-blur border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-muted"
                    aria-label={`Editar ${u.nombre}`}
                  >
                    <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </motion.button>
              ))}

              {/* Tarjeta añadir */}
              <motion.button
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: 0.4 + usuarios.length * 0.05,
                }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={nuevoUsuario}
                className="flex flex-col items-center justify-center gap-3 bg-card/50 border-2 border-dashed border-border rounded-2xl p-6 hover:border-foreground/30 hover:bg-card transition-all duration-200 min-h-[148px]"
              >
                <span
                  className="flex items-center justify-center w-14 h-14 rounded-full"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    color: "var(--accent-color)",
                  }}
                >
                  <Plus className="w-6 h-6" />
                </span>
                <span className="text-sm font-medium text-muted-foreground">
                  Añadir usuario
                </span>
              </motion.button>
            </div>
          )}
        </motion.div>

        {/* ── Sección visual: supermercados + categorías (desktop) ──── */}
        {usuarios.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="mt-12 space-y-8"
          >
            {/* Supermercados disponibles */}
            <div className="text-center">
              <p className="text-[13px] font-medium text-muted-foreground mb-4">
                Compara precios en todos estos supermercados
              </p>
              <SupermercadosGrid />
            </div>

            {/* Categorías de productos */}
            <div>
              <div className="flex items-center justify-center gap-2 mb-4">
                <Grid3x3
                  className="w-4 h-4 text-muted-foreground"
                  strokeWidth={1.75}
                />
                <p className="text-[13px] font-medium text-muted-foreground">
                  Explora por categorías
                </p>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2 max-w-3xl mx-auto">
                {CATEGORIAS.map((cat, i) => (
                  <motion.div
                    key={cat.nombre}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2, delay: 0.7 + i * 0.02 }}
                    className="flex flex-col items-center gap-1.5 p-3"
                  >
                    <span className="text-2xl leading-none">{cat.emoji}</span>
                    <span className="text-[11px] font-medium text-foreground/60 leading-tight text-center">
                      {cat.nombre}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <UserEditorDialog
        key={`${editando ? "edit" : "new"}-${editando?.id ?? aperturaId}`}
        abierto={editorAbierto}
        usuario={editando}
        onCerrar={() => setEditorAbierto(false)}
        onGuardar={guardar}
        onEliminar={eliminar}
      />
    </div>
  );
}
