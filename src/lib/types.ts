/**
 * Tipos compartidos del frontend para la lista de la compra con Soysuper.
 */

/** Producto normalizado, tanto si viene del scraping como del alta manual. */
export interface Producto {
  /** Identificador único. */
  id: string;
  /** Nombre del producto. */
  nombre: string;
  /** Marca comercial. */
  marca: string;
  /** Precio en euros. */
  precio: number;
  /** Precio con formato original (ej. "1,79€ / Botella 1 litro"). */
  precioTexto?: string;
  /** URL de la imagen. */
  imagen: string;
  /** URL del producto en Soysuper (opcional). */
  url?: string;
  /** Supermercado asignado al producto. */
  supermercado: string;
  /** Cantidad en la lista de la compra. */
  cantidad: number;
  /** Origen del producto: scraping de Soysuper o alta manual. */
  origen: "soysuper" | "manual";
}

/** Perfil de usuario para la pantalla de bienvenida. */
export interface Usuario {
  id: string;
  nombre: string;
  /** Emoji representativo del avatar. */
  emoji: string;
  /** Color de acento (clase Tailwind). */
  color: string;
}

/** Supermercado seleccionable. */
export interface Supermercado {
  id: string;
  nombre: string;
  emoji: string;
  /** Color de acento (clase Tailwind). */
  color: string;
}

/** Respuesta del endpoint /api/buscar. */
export interface RespuestaBusqueda {
  ok: boolean;
  query: string;
  total: number;
  productos: Array<Omit<Producto, "cantidad" | "origen">>;
  fuente: string;
  tiempoMs?: number;
  mensaje?: string;
  error?: string;
}

/** Perfiles de usuario predefinidos para la pantalla de bienvenida. */
export const USUARIOS: Usuario[] = [
  { id: "ana", nombre: "Ana", emoji: "👩", color: "bg-rose-100 text-rose-700" },
  { id: "carlos", nombre: "Carlos", emoji: "👨", color: "bg-emerald-100 text-emerald-700" },
  { id: "lucia", nombre: "Lucía", emoji: "👧", color: "bg-amber-100 text-amber-700" },
  { id: "marcos", nombre: "Marcos", emoji: "🧒", color: "bg-sky-100 text-sky-700" },
  { id: "invitado", nombre: "Invitado", emoji: "🛒", color: "bg-stone-100 text-stone-700" },
];

/** Supermercados disponibles en el selector. */
export const SUPERMERCADOS: Supermercado[] = [
  { id: "mercadona", nombre: "Mercadona", emoji: "🟢", color: "bg-emerald-500" },
  { id: "carrefour", nombre: "Carrefour", emoji: "🔵", color: "bg-blue-500" },
  { id: "dia", nombre: "Dia", emoji: "🔴", color: "bg-red-500" },
  { id: "lidl", nombre: "Lidl", emoji: "🟡", color: "bg-yellow-500" },
  { id: "alcampo", nombre: "Alcampo", emoji: "🟠", color: "bg-orange-500" },
  { id: "eroski", nombre: "Eroski", emoji: "🔵", color: "bg-cyan-600" },
  { id: "consum", nombre: "Consum", emoji: "🟠", color: "bg-amber-500" },
  { id: "soysuper", nombre: "Comparar (Soysuper)", emoji: "🛒", color: "bg-stone-600" },
];
