"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Camera, Trash2, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar } from "@/components/avatar";
import {
  COLORES_USUARIO,
  EMOJIS_AVATAR,
  type Usuario,
} from "@/lib/types";

/**
 * Diálogo para crear o editar un usuario.
 * Permite elegir emoji, subir una foto de perfil (base64) y color.
 */
export function UserEditorDialog({
  abierto,
  usuario, // null = creando, objeto = editando
  onCerrar,
  onGuardar,
  onEliminar,
}: {
  abierto: boolean;
  usuario: Usuario | null;
  onCerrar: () => void;
  onGuardar: (data: {
    nombre: string;
    emoji: string;
    foto: string | null;
    color: string;
  }) => void;
  onEliminar?: (id: string) => void;
}) {
  const [nombre, setNombre] = useState(usuario?.nombre ?? "");
  const [emoji, setEmoji] = useState(usuario?.emoji ?? "🛒");
  const [foto, setFoto] = useState<string | null>(usuario?.foto ?? null);
  const [color, setColor] = useState(usuario?.color ?? "emerald");
  const [usandoEmoji, setUsandoEmoji] = useState(!usuario?.foto);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset del formulario cuando se abre el diálogo o cambia el usuario objetivo.
  // Se usa una clave en el padre para forzar el remontaje, por lo que aquí
  // solo reiniciamos el modo de avatar si llega una foto nueva.

  const handleFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 600_000) {
      alert("La imagen es demasiado grande. Usa una de menos de 500 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFoto(reader.result as string);
      setUsandoEmoji(false);
    };
    reader.readAsDataURL(file);
  };

  const guardar = () => {
    if (!nombre.trim()) return;
    onGuardar({
      nombre: nombre.trim(),
      emoji,
      foto: usandoEmoji ? null : foto,
      color,
    });
  };

  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto scrollbar-custom">
        <DialogHeader>
          <DialogTitle>
            {usuario ? "Editar usuario" : "Nuevo usuario"}
          </DialogTitle>
          <DialogDescription>
            Personaliza el perfil con un emoji o una foto, y elige un color
            identificativo.
          </DialogDescription>
        </DialogHeader>

        {/* Vista previa del avatar */}
        <div className="flex flex-col items-center gap-2 py-2">
          <Avatar
            usuario={{ nombre: nombre || "Usuario", emoji, foto: usandoEmoji ? null : foto, color }}
            size="xl"
          />
          <p className="text-sm font-medium text-stone-600">
            {nombre || "Vista previa"}
          </p>
        </div>

        <div className="space-y-4">
          {/* Nombre */}
          <div className="space-y-1.5">
            <Label htmlFor="u-nombre">Nombre</Label>
            <Input
              id="u-nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Ana"
              maxLength={40}
              autoFocus
            />
          </div>

          {/* Tipo de avatar */}
          <div className="space-y-1.5">
            <Label>Foto de perfil</Label>
            <div className="flex gap-2">
              <button
                onClick={() => setUsandoEmoji(true)}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                  usandoEmoji
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                }`}
              >
                Emoji
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border transition-colors flex items-center justify-center gap-1.5 ${
                  !usandoEmoji
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                }`}
              >
                <Camera className="w-4 h-4" />
                Subir foto
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFoto}
                className="hidden"
              />
            </div>
          </div>

          {/* Selector de emoji */}
          {usandoEmoji && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="grid grid-cols-8 gap-1.5"
            >
              {EMOJIS_AVATAR.map((e) => (
                <button
                  key={e}
                  onClick={() => setEmoji(e)}
                  className={`aspect-square rounded-lg text-xl flex items-center justify-center transition-all ${
                    emoji === e
                      ? "bg-stone-900 scale-110"
                      : "bg-stone-100 hover:bg-stone-200"
                  }`}
                >
                  {e}
                </button>
              ))}
            </motion.div>
          )}

          {/* Preview de foto subida */}
          {!usandoEmoji && foto && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-stone-500 truncate flex-1">
                Foto cargada
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFoto(null);
                  setUsandoEmoji(true);
                }}
                className="text-red-500 hover:bg-red-50 h-8"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}

          {/* Color */}
          <div className="space-y-1.5">
            <Label>Color identificativo</Label>
            <div className="grid grid-cols-4 gap-2">
              {COLORES_USUARIO.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setColor(c.id)}
                  className={`flex items-center gap-1.5 px-2 py-2 rounded-lg text-xs font-medium border transition-all ${
                    color === c.id
                      ? "border-stone-900 ring-1 ring-stone-900"
                      : "border-stone-200 hover:border-stone-300"
                  } ${c.clase}`}
                >
                  {color === c.id && <Check className="w-3 h-3" />}
                  {c.nombre}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 flex-col sm:flex-row">
          {usuario && onEliminar && (
            <Button
              variant="outline"
              onClick={() => onEliminar(usuario.id)}
              className="text-red-600 border-red-200 hover:bg-red-50 sm:mr-auto"
            >
              <Trash2 className="w-4 h-4 mr-1.5" />
              Eliminar
            </Button>
          )}
          <Button variant="outline" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button
            onClick={guardar}
            disabled={!nombre.trim()}
            className="bg-stone-900 hover:bg-stone-800 text-white"
          >
            <Check className="w-4 h-4 mr-1.5" />
            {usuario ? "Guardar" : "Crear"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
