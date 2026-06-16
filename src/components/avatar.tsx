"use client";

import type { Usuario } from "@/lib/types";
import { claseColor } from "@/lib/types";

/**
 * Avatar de usuario: muestra la foto subida si existe, si no el emoji.
 * Tamaño configurable.
 */
export function Avatar({
  usuario,
  size = "md",
}: {
  usuario: Pick<Usuario, "emoji" | "foto" | "color" | "nombre">;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}) {
  const tamanos: Record<string, string> = {
    xs: "w-6 h-6 text-xs",
    sm: "w-8 h-8 text-base",
    md: "w-10 h-10 text-xl",
    lg: "w-14 h-14 text-2xl",
    xl: "w-20 h-20 text-4xl",
  };

  const clases = `${tamanos[size]} rounded-full flex items-center justify-center overflow-hidden flex-shrink-0 ${claseColor(
    usuario.color
  )}`;

  if (usuario.foto) {
    return (
      <span className={clases} title={usuario.nombre}>
        <img
          src={usuario.foto}
          alt={usuario.nombre}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  return (
    <span className={clases} title={usuario.nombre}>
      <span>{usuario.emoji}</span>
    </span>
  );
}
