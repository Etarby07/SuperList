"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  ShoppingBasket,
  Sparkles,
  ScanSearch,
  Plus,
  Pencil,
  Settings,
  Users,
} from "lucide-react";
import type { Usuario } from "@/lib/types";
import { Avatar } from "@/components/avatar";
import { UserEditorDialog } from "@/components/user-editor-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

/**
 * Pantalla de bienvenida con selección y gestión de usuarios.
 * Los usuarios se guardan en la base de datos (compartidos entre
 * todos los dispositivos que accedan a la aplicación).
 */
export function WelcomeScreen({
  onSelect,
  onAbrirAjustes,
}: {
  onSelect: (u: Usuario) => void;
  onAbrirAjustes: () => void;
}) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [editorAbierto, setEditorAbierto] = useState(false);
  const [editando, setEditando] = useState<Usuario | null>(null);
  // Contador que cambia en cada apertura para forzar el remontaje del
  // formulario y reiniciar su estado (evita arrastrar valores previos).
  const [aperturaId, setAperturaId] = useState(0);
  const { toast } = useToast();

  const cargarUsuarios = useCallback(async () => {
    try {
      const res = await fetch("/api/usuarios", { cache: "no-store" });
      const data = await res.json();
      if (data.ok) setUsuarios(data.usuarios);
    } catch {
      /* ignore */
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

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
        await cargarUsuarios();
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
    if (!confirm("¿Eliminar este usuario? Se borrarán sus listas y productos.")) return;
    try {
      const res = await fetch(`/api/usuarios/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.ok) {
        setEditorAbierto(false);
        await cargarUsuarios();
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

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-8 sm:py-10">
      <div className="w-full max-w-3xl">
        {/* Botón de ajustes arriba a la derecha (móvil) */}
        <div className="flex justify-end mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onAbrirAjustes}
            className="text-stone-500"
          >
            <Settings className="w-4 h-4 mr-1.5" />
            Ajustes
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8 sm:mb-10"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl text-white shadow-lg mb-5"
            style={{ backgroundColor: "var(--accent-color)" }}
          >
            <ShoppingBasket className="w-10 h-10" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            ListaSmart
          </h1>
          <p className="mt-3 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto px-2">
            Lista de la compra <span className="font-semibold" style={{ color: "var(--accent-color)" }}>colaborativa</span> con
            precios reales de Soysuper. Varios usuarios, listas compartidas y
            ajustes a tu gusto.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 bg-card border border-border rounded-full px-3 py-1.5">
              <ScanSearch className="w-4 h-4" style={{ color: "var(--accent-color)" }} />
              Scraping en tiempo real
            </span>
            <span className="inline-flex items-center gap-1.5 bg-card border border-border rounded-full px-3 py-1.5">
              <Users className="w-4 h-4" style={{ color: "var(--accent-color)" }} />
              Colaborativa
            </span>
            <span className="inline-flex items-center gap-1.5 bg-card border border-border rounded-full px-3 py-1.5">
              <Sparkles className="w-4 h-4" style={{ color: "var(--accent-color)" }} />
              Modo libre
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              ¿Quién va a comprar?
            </p>
            <Button
              onClick={nuevoUsuario}
              size="sm"
              variant="outline"
              className="h-8"
            >
              <Plus className="w-4 h-4 mr-1" />
              Nuevo
            </Button>
          </div>

          {cargando ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 bg-card border border-border rounded-2xl animate-pulse"
                />
              ))}
            </div>
          ) : usuarios.length === 0 ? (
            <div className="text-center py-10 bg-card border border-dashed border-border rounded-2xl">
              <p className="text-muted-foreground mb-4">
                Aún no hay usuarios. Crea el primero para empezar.
              </p>
              <Button onClick={nuevoUsuario} style={{ backgroundColor: "var(--accent-color)" }} className="text-white">
                <Plus className="w-4 h-4 mr-1.5" />
                Crear usuario
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {usuarios.map((u, i) => (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.3 + i * 0.05 }}
                  className="group relative bg-card border border-border rounded-2xl p-5 hover:border-foreground/30 hover:shadow-md transition-all"
                >
                  <button
                    onClick={() => onSelect(u)}
                    className="flex flex-col items-center gap-3 w-full"
                  >
                    <Avatar usuario={u} size="lg" />
                    <span className="font-semibold text-sm sm:text-base">
                      {u.nombre}
                    </span>
                  </button>
                  <button
                    onClick={() => editarUsuario(u)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-background/80 backdrop-blur border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-muted"
                    aria-label={`Editar ${u.nombre}`}
                  >
                    <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </motion.div>
              ))}

              {/* Tarjeta de añadir */}
              <motion.button
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + usuarios.length * 0.05 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={nuevoUsuario}
                className="flex flex-col items-center justify-center gap-3 bg-card border border-dashed border-border rounded-2xl p-5 hover:border-foreground/40 transition-colors min-h-[112px]"
              >
                <span
                  className="flex items-center justify-center w-14 h-14 rounded-full text-2xl"
                  style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-color)" }}
                >
                  <Plus className="w-6 h-6" />
                </span>
                <span className="text-sm font-medium text-muted-foreground">
                  Añadir
                </span>
              </motion.button>
            </div>
          )}
          <p className="text-center text-xs text-muted-foreground mt-6">
            Los usuarios y listas se guardan en el servidor y son compartidos.
          </p>
        </motion.div>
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
