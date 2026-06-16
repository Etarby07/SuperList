/**
 * Store global de la aplicación con Zustand.
 * Gestiona el usuario seleccionado, el supermercado activo y la lista
 * de la compra (carrito) con persistencia en localStorage.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Producto, Usuario, Supermercado } from "./types";
import { USUARIOS, SUPERMERCADOS } from "./types";

interface EstadoTienda {
  /** Usuario actualmente seleccionado (null = pantalla de bienvenida). */
  usuario: Usuario | null;
  /** Supermercado activo. */
  supermercado: Supermercado;
  /** Productos en la lista de la compra. */
  carrito: Producto[];
  /** Panel de la lista visible en móvil. */
  panelListaAbierto: boolean;

  // Acciones
  seleccionarUsuario: (u: Usuario) => void;
  cerrarSesion: () => void;
  setSupermercado: (s: Supermercado) => void;
  anyadirProducto: (p: Omit<Producto, "cantidad">) => void;
  quitarProducto: (id: string) => void;
  cambiarCantidad: (id: string, delta: number) => void;
  vaciarCarrito: () => void;
  setPanelListaAbierto: (abierto: boolean) => void;
  /** Total acumulado del carrito. */
  total: () => number;
  /** Número total de unidades. */
  unidades: () => number;
}

export const useTienda = create<EstadoTienda>()(
  persist(
    (set, get) => ({
      usuario: null,
      supermercado: SUPERMERCADOS[0],
      carrito: [],
      panelListaAbierto: false,

      seleccionarUsuario: (u) => set({ usuario: u }),
      cerrarSesion: () => set({ usuario: null, carrito: [] }),
      setSupermercado: (s) => set({ supermercado: s }),

      anyadirProducto: (p) =>
        set((state) => {
          const existente = state.carrito.find((c) => c.id === p.id);
          if (existente) {
            return {
              carrito: state.carrito.map((c) =>
                c.id === p.id ? { ...c, cantidad: c.cantidad + 1 } : c
              ),
            };
          }
          return { carrito: [...state.carrito, { ...p, cantidad: 1 }] };
        }),

      quitarProducto: (id) =>
        set((state) => ({
          carrito: state.carrito.filter((c) => c.id !== id),
        })),

      cambiarCantidad: (id, delta) =>
        set((state) => ({
          carrito: state.carrito
            .map((c) =>
              c.id === id ? { ...c, cantidad: Math.max(0, c.cantidad + delta) } : c
            )
            .filter((c) => c.cantidad > 0),
        })),

      vaciarCarrito: () => set({ carrito: [] }),
      setPanelListaAbierto: (abierto) => set({ panelListaAbierto: abierto }),

      total: () =>
        get().carrito.reduce((sum, c) => sum + c.precio * c.cantidad, 0),
      unidades: () => get().carrito.reduce((sum, c) => sum + c.cantidad, 0),
    }),
    {
      name: "soysuper-lista-compra",
      // Solo persistimos usuario y carrito; el supermercado por defecto está bien.
      partialize: (state) => ({
        usuario: state.usuario,
        carrito: state.carrito,
        supermercado: state.supermercado,
      }),
    }
  )
);

export { USUARIOS, SUPERMERCADOS };
