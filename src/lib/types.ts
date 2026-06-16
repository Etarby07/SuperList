/**
 * Tipos compartidos entre frontend y backend.
 * Reflejan los modelos de Prisma (Usuario, Lista, ItemLista).
 */

export interface Usuario {
  id: string;
  nombre: string;
  emoji: string;
  /** Foto de perfil como data URL base64 (opcional). */
  foto: string | null;
  /** Color de acento (clave del mapa de colores). */
  color: string;
  createdAt?: string;
}

export interface ItemLista {
  id: string;
  listaId: string;
  nombre: string;
  marca: string;
  precio: number;
  precioTexto: string;
  precioUnitario: string;
  imagen: string;
  url: string;
  cantidad: number;
  supermercado: string;
  origen: "soysuper" | "manual";
  /** Marcado como comprado (tachado) en el Modo Vista. */
  comprado: boolean;
  addedBy: Usuario;
  addedById: string;
  createdAt: string;
}

export interface Lista {
  id: string;
  nombre: string;
  supermercado: string;
  creador: Usuario;
  creadorId: string;
  comprador: Usuario | null;
  compradorId: string | null;
  items: ItemLista[];
  total: number;
  unidades: number;
  createdAt: string;
  updatedAt: string;
}

/** Respuesta del endpoint de scraping /api/buscar. */
export interface RespuestaBusqueda {
  ok: boolean;
  query: string;
  total: number;
  productos: Array<{
    id: string;
    nombre: string;
    marca: string;
    precio: number;
    precioTexto: string;
    precioUnitario: string;
    imagen: string;
    url: string;
    supermercado: string;
  }>;
  fuente: string;
  tiempoMs?: number;
  mensaje?: string;
  error?: string;
}

/** Supermercados disponibles en el selector. */
export interface Supermercado {
  id: string;
  nombre: string;
  emoji: string;
}

export const SUPERMERCADOS: Supermercado[] = [
  { id: "mercadona", nombre: "Mercadona", emoji: "🟢" },
  { id: "carrefour", nombre: "Carrefour", emoji: "🔵" },
  { id: "dia", nombre: "Dia", emoji: "🔴" },
  { id: "lidl", nombre: "Lidl", emoji: "🟡" },
  { id: "alcampo", nombre: "Alcampo", emoji: "🟠" },
  { id: "eroski", nombre: "Eroski", emoji: "🔷" },
  { id: "consum", nombre: "Consum", emoji: "🟠" },
  { id: "soysuper", nombre: "Comparar (Soysuper)", emoji: "🛒" },
];

/** Colores de acento disponibles para usuarios. */
export const COLORES_USUARIO = [
  { id: "emerald", nombre: "Verde", clase: "bg-emerald-100 text-emerald-700" },
  { id: "rose", nombre: "Rosa", clase: "bg-rose-100 text-rose-700" },
  { id: "amber", nombre: "Ámbar", clase: "bg-amber-100 text-amber-700" },
  { id: "sky", nombre: "Azul cielo", clase: "bg-sky-100 text-sky-700" },
  { id: "violet", nombre: "Violeta", clase: "bg-violet-100 text-violet-700" },
  { id: "orange", nombre: "Naranja", clase: "bg-orange-100 text-orange-700" },
  { id: "teal", nombre: "Turquesa", clase: "bg-teal-100 text-teal-700" },
  { id: "stone", nombre: "Gris", clase: "bg-stone-100 text-stone-700" },
] as const;

/** Devuelve la clase Tailwind para un color de usuario. */
export function claseColor(color: string): string {
  const encontrado = COLORES_USUARIO.find((c) => c.id === color);
  return encontrado ? encontrado.clase : COLORES_USUARIO[0].clase;
}

/** Emojis sugeridos para avatares. */
export const EMOJIS_AVATAR = [
  "🛒", "👩", "👨", "👧", "🧒", "👶", "👵", "👴",
  "🧑‍🍳", "👩‍🍳", "👨‍🍳", "🧑‍🌾", "🐱", "🐶", "🦊", "🐻",
  "🦉", "🐰", "🦁", "🐼", "🌟", "🍎", "🥕", "🍞",
];
