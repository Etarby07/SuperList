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
  /** Presupuesto opcional en euros para avisar al superarlo. */
  presupuesto: number | null;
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
  /** Color de acento (hex) según la identidad del supermercado. */
  accent: string;
  /** Color de acento suave (hex) para fondos. */
  accentSoft: string;
  /** Clase Tailwind para chips/badges. */
  chip: string;
}

export const SUPERMERCADOS: Supermercado[] = [
  {
    id: "mercadona",
    nombre: "Mercadona",
    emoji: "🟢",
    accent: "#059669",
    accentSoft: "#d1fae5",
    chip: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    id: "carrefour",
    nombre: "Carrefour",
    emoji: "🔵",
    accent: "#2563eb",
    accentSoft: "#dbeafe",
    chip: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    id: "dia",
    nombre: "Dia",
    emoji: "🔴",
    accent: "#dc2626",
    accentSoft: "#fee2e2",
    chip: "bg-red-50 text-red-700 border-red-200",
  },
  {
    id: "lidl",
    nombre: "Lidl",
    emoji: "🟡",
    accent: "#ca8a04",
    accentSoft: "#fef9c3",
    chip: "bg-yellow-50 text-yellow-700 border-yellow-200",
  },
  {
    id: "alcampo",
    nombre: "Alcampo",
    emoji: "🟠",
    accent: "#ea580c",
    accentSoft: "#ffedd5",
    chip: "bg-orange-50 text-orange-700 border-orange-200",
  },
  {
    id: "eroski",
    nombre: "Eroski",
    emoji: "🔷",
    accent: "#0891b2",
    accentSoft: "#cffafe",
    chip: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  {
    id: "consum",
    nombre: "Consum",
    emoji: "🟧",
    accent: "#d97706",
    accentSoft: "#fef3c7",
    chip: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    id: "soysuper",
    nombre: "Comparar (Soysuper)",
    emoji: "🛒",
    accent: "#475569",
    accentSoft: "#f1f5f9",
    chip: "bg-slate-50 text-slate-700 border-slate-200",
  },
];

/** Devuelve el supermercado por nombre (fallback: Mercadona). */
export function supermercadoPorNombre(nombre: string): Supermercado {
  return (
    SUPERMERCADOS.find(
      (s) => s.nombre.toLowerCase() === nombre.toLowerCase()
    ) ?? SUPERMERCADOS[0]
  );
}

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

/**
 * Mapa supermercado → marca blanca (para priorizar resultados de búsqueda).
 * Al buscar dentro de una lista de un supermercado concreto, los productos
 * de su marca blanca aparecen primero.
 */
export const MARCA_BLANCA: Record<string, string> = {
  mercadona: "Hacendado",
  carrefour: "Carrefour",
  dia: "Dia",
  lidl: "Milbona",
  alcampo: "Alcampo",
  eroski: "Eroski",
  consum: "Consum",
  soysuper: "",
};

/** Devuelve la marca blanca de un supermercado por su nombre. */
export function marcaBlancaDe(supermercadoNombre: string): string {
  const sm = SUPERMERCADOS.find(
    (s) => s.nombre.toLowerCase() === supermercadoNombre.toLowerCase()
  );
  if (!sm) return "";
  return MARCA_BLANCA[sm.id] ?? "";
}

/**
 * Categorías de compra habituales para mostrar en el estado vacío del
 * buscador. Cada categoría tiene un término de búsqueda optimizado para
 * Soysuper.
 */
export interface Categoria {
  nombre: string;
  emoji: string;
  busqueda: string;
}

export const CATEGORIAS: Categoria[] = [
  { nombre: "Lácteos", emoji: "🥛", busqueda: "leche" },
  { nombre: "Yogures", emoji: "🥣", busqueda: "yogur" },
  { nombre: "Quesos", emoji: "🧀", busqueda: "queso" },
  { nombre: "Huevos", emoji: "🥚", busqueda: "huevos" },
  { nombre: "Pan", emoji: "🍞", busqueda: "pan" },
  { nombre: "Fruta", emoji: "🍎", busqueda: "manzana" },
  { nombre: "Verdura", emoji: "🥕", busqueda: "tomate" },
  { nombre: "Carne", emoji: "🥩", busqueda: "carne" },
  { nombre: "Pescado", emoji: "🐟", busqueda: "pescado" },
  { nombre: "Aceite", emoji: "🫒", busqueda: "aceite oliva" },
  { nombre: "Arroz", emoji: "🍚", busqueda: "arroz" },
  { nombre: "Pasta", emoji: "🍝", busqueda: "pasta" },
  { nombre: "Galletas", emoji: "🍪", busqueda: "galletas" },
  { nombre: "Cereales", emoji: "🥣", busqueda: "cereales" },
  { nombre: "Café", emoji: "☕", busqueda: "cafe" },
  { nombre: "Zumo", emoji: "🧃", busqueda: "zumo" },
  { nombre: "Agua", emoji: "💧", busqueda: "agua" },
  { nombre: "Limpieza", emoji: "🧽", busqueda: "limpiador" },
  { nombre: "Higiene", emoji: "🧴", busqueda: "champu" },
  { nombre: "Congelados", emoji: "🧊", busqueda: "helado" },
];
