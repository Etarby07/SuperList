"use client";

/**
 * Ajustes de interfaz del usuario (preferencias locales por dispositivo).
 * Se persisten en localStorage y se aplican vía variables CSS.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Tema = "claro" | "oscuro" | "sistema";
export type TamanoFuente = "pequeno" | "mediano" | "grande";
export type Densidad = "compacta" | "comoda";
export type FormatoPrecio = "coma" | "punto"; // 1,99€ vs 1.99€
export type ColorAcento =
  | "emerald"
  | "rose"
  | "amber"
  | "violet"
  | "teal"
  | "orange";

export interface Ajustes {
  tema: Tema;
  tamanoFuente: TamanoFuente;
  densidad: Densidad;
  mostrarImagenes: boolean;
  formatoPrecio: FormatoPrecio;
  colorAcento: ColorAcento;
  /** Vibración al añadir productos (móvil). */
  vibracion: boolean;
  /** Confirmar antes de eliminar. */
  confirmarBorrado: boolean;

  setTema: (t: Tema) => void;
  setTamanoFuente: (t: TamanoFuente) => void;
  setDensidad: (d: Densidad) => void;
  setMostrarImagenes: (m: boolean) => void;
  setFormatoPrecio: (f: FormatoPrecio) => void;
  setColorAcento: (c: ColorAcento) => void;
  setVibracion: (v: boolean) => void;
  setConfirmarBorrado: (c: boolean) => void;
  reset: () => void;
}

const defaults = {
  tema: "claro" as Tema,
  tamanoFuente: "mediano" as TamanoFuente,
  densidad: "comoda" as Densidad,
  mostrarImagenes: true,
  formatoPrecio: "coma" as FormatoPrecio,
  colorAcento: "emerald" as ColorAcento,
  vibracion: true,
  confirmarBorrado: true,
};

export const useAjustes = create<Ajustes>()(
  persist(
    (set) => ({
      ...defaults,
      setTema: (tema) => set({ tema }),
      setTamanoFuente: (tamanoFuente) => set({ tamanoFuente }),
      setDensidad: (densidad) => set({ densidad }),
      setMostrarImagenes: (mostrarImagenes) => set({ mostrarImagenes }),
      setFormatoPrecio: (formatoPrecio) => set({ formatoPrecio }),
      setColorAcento: (colorAcento) => set({ colorAcento }),
      setVibracion: (vibracion) => set({ vibracion }),
      setConfirmarBorrado: (confirmarBorrado) => set({ confirmarBorrado }),
      reset: () => set(defaults),
    }),
    { name: "listasmart-ajustes" }
  )
);

/**
 * Mapa de colores de acento a variables CSS (--accent-*).
 * Se aplica sobre el elemento <html>.
 */
export const COLORES_ACENTO: Record<
  ColorAcento,
  { nombre: string; hex: string; hexSuave: string }
> = {
  emerald: { nombre: "Verde", hex: "#059669", hexSuave: "#d1fae5" },
  rose: { nombre: "Rosa", hex: "#e11d48", hexSuave: "#ffe4e6" },
  amber: { nombre: "Ámbar", hex: "#d97706", hexSuave: "#fef3c7" },
  violet: { nombre: "Violeta", hex: "#7c3aed", hexSuave: "#ede9fe" },
  teal: { nombre: "Turquesa", hex: "#0d9488", hexSuave: "#ccfbf1" },
  orange: { nombre: "Naranja", hex: "#ea580c", hexSuave: "#ffedd5" },
};

/** Formatea un precio según las preferencias del usuario. */
export function formatearPrecio(
  precio: number,
  formato: FormatoPrecio
): string {
  const str = precio.toFixed(2);
  return formato === "coma" ? `${str.replace(".", ",")}€` : `${str}€`;
}
