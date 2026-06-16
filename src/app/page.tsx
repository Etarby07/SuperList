"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Loader2,
  Store,
  LogOut,
  PackagePlus,
  ShoppingCart,
  X,
  AlertCircle,
  ScanSearch,
  Receipt,
} from "lucide-react";
import { useTienda, USUARIOS, SUPERMERCADOS } from "@/lib/store";
import { useDebounce } from "@/hooks/use-debounce";
import type { Producto, RespuestaBusqueda, Usuario } from "@/lib/types";
import { WelcomeScreen } from "@/components/welcome-screen";
import { ProductCard } from "@/components/product-card";
import { ShoppingList } from "@/components/shopping-list";
import { ManualAddDialog } from "@/components/manual-add-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const {
    usuario,
    supermercado,
    carrito,
    seleccionarUsuario,
    cerrarSesion,
    setSupermercado,
    anyadirProducto,
    quitarProducto,
    cambiarCantidad,
    vaciarCarrito,
    panelListaAbierto,
    setPanelListaAbierto,
    total,
    unidades,
  } = useTienda();

  const { toast } = useToast();

  // ── Estado de búsqueda ──────────────────────────────────────────────
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 550);
  const [resultados, setResultados] = useState<
    Array<Omit<Producto, "cantidad" | "origen">>
  >([]);
  const [cargando, setCargando] = useState(false);
  const [buscado, setBuscado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Modo Libre (alta manual) ────────────────────────────────────────
  const [manualAbierto, setManualAbierto] = useState(false);

  // ── Búsqueda al cambiar el término debounced ────────────────────────
  const buscar = useCallback(async (termino: string) => {
    if (termino.trim().length < 2) {
      setResultados([]);
      setBuscado(false);
      setError(null);
      return;
    }

    setCargando(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/buscar?q=${encodeURIComponent(termino.trim())}&limit=24`
      );
      const data: RespuestaBusqueda = await res.json();

      if (data.ok) {
        setResultados(data.productos);
        setBuscado(true);
        if (data.total === 0 && data.mensaje) {
          // No disolvemos error: simplemente sin resultados -> Modo Libre.
        }
      } else {
        setResultados([]);
        setBuscado(true);
        setError(data.error ?? "No se pudieron cargar resultados.");
      }
    } catch (e) {
      setResultados([]);
      setBuscado(true);
      setError(
        e instanceof Error ? e.message : "Error de red al buscar productos."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (debouncedQuery) {
      buscar(debouncedQuery);
    } else {
      setResultados([]);
      setBuscado(false);
      setError(null);
    }
  }, [debouncedQuery, buscar]);

  // ── Añadir producto del scraping al carrito ─────────────────────────
  const anyadirAlCarrito = useCallback(
    (p: Omit<Producto, "cantidad" | "origen">) => {
      anyadirProducto({ ...p, origen: p.origen ?? "soysuper" });
      toast({
        title: "Producto añadido",
        description: `${p.nombre} · ${p.precio.toFixed(2).replace(".", ",")}€`,
      });
    },
    [anyadirProducto, toast]
  );

  // ── Guardar producto manual ─────────────────────────────────────────
  const guardarManual = useCallback(
    (p: { nombre: string; marca: string; precio: number; imagen: string }) => {
      const nuevo: Producto = {
        id: `manual_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        nombre: p.nombre,
        marca: p.marca,
        precio: p.precio,
        imagen: p.imagen,
        supermercado: supermercado.nombre,
        cantidad: 1,
        origen: "manual",
      };
      anyadirProducto(nuevo);
      setManualAbierto(false);
      toast({
        title: "Producto manual añadido",
        description: `${nuevo.nombre} · ${nuevo.precio
          .toFixed(2)
          .replace(".", ",")}€`,
      });
    },
    [anyadirProducto, supermercado, toast]
  );

  // ── Pantalla de bienvenida ──────────────────────────────────────────
  if (!usuario) {
    return (
      <div className="min-h-screen flex flex-col bg-stone-50">
        <WelcomeScreen onSelect={seleccionarUsuario} />
        <Footer
          total={0}
          unidades={0}
          onAbrirLista={() => {}}
          mostrarBotonLista={false}
        />
      </div>
    );
  }

  const sinResultados = buscado && resultados.length === 0 && !cargando;

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      {/* ── Cabecera ──────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-600 text-white">
              <Store className="w-5 h-5" />
            </span>
            <span className="font-bold text-stone-900 hidden sm:block">
              ListaSmart
            </span>
          </div>

          {/* Selector de supermercado */}
          <div className="flex-1 min-w-0 overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-1.5 justify-start sm:justify-center">
              {SUPERMERCADOS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSupermercado(s)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    supermercado.id === s.id
                      ? "bg-stone-900 text-white shadow-sm"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  <span>{s.emoji}</span>
                  <span className="hidden md:inline">{s.nombre}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Usuario + cerrar sesión */}
          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-full ${usuario.color}`}
            >
              <span className="text-lg">{usuario.emoji}</span>
              <span className="text-sm font-semibold hidden sm:block">
                {usuario.nombre}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={cerrarSesion}
              className="text-stone-400 hover:text-red-600 hover:bg-red-50"
              title="Cambiar usuario"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* ── Contenido principal ──────────────────────────────────── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Columna de búsqueda + resultados */}
          <section className="lg:col-span-2 space-y-4">
            {/* Buscador */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400 pointer-events-none" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Buscar en ${supermercado.nombre} (ej. leche, galletas, aceite)...`}
                className="pl-12 pr-24 h-14 text-base rounded-2xl border-stone-200 bg-white shadow-sm focus-visible:ring-emerald-500"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                {cargando && (
                  <Loader2 className="w-5 h-5 text-emerald-600 animate-spin" />
                )}
                {query && !cargando && (
                  <button
                    onClick={() => setQuery("")}
                    className="text-stone-400 hover:text-stone-600 p-1"
                    aria-label="Limpiar búsqueda"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Estado: cargando inicial */}
            {cargando && resultados.length === 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white border border-stone-200 rounded-2xl overflow-hidden"
                  >
                    <div className="aspect-square bg-stone-100 animate-pulse" />
                    <div className="p-3 space-y-2">
                      <div className="h-3 w-1/3 bg-stone-100 rounded animate-pulse" />
                      <div className="h-4 w-2/3 bg-stone-100 rounded animate-pulse" />
                      <div className="h-8 bg-stone-100 rounded animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Estado: sin resultados -> Modo Libre */}
            {sinResultados && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-amber-200 rounded-2xl p-6 text-center"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-amber-100 text-amber-600 mb-3">
                  <ScanSearch className="w-7 h-7" />
                </div>
                <h3 className="font-semibold text-stone-800 text-lg">
                  No encontramos resultados
                  {query && (
                    <span className="text-stone-500 font-normal">
                      {" "}
                      para “{query}”
                    </span>
                  )}
                </h3>
                <p className="text-sm text-stone-500 mt-1.5 max-w-md mx-auto">
                  {error
                    ? "Hubo un problema al conectar con Soysuper. Puedes añadir el producto manualmente con el Modo Libre."
                    : "Soysuper no devolvió coincidencias. Activa el Modo Libre y añade el producto a mano en tu lista."}
                </p>
                <Button
                  onClick={() => setManualAbierto(true)}
                  className="mt-4 bg-amber-500 hover:bg-amber-600 text-white"
                >
                  <PackagePlus className="w-4 h-4 mr-1.5" />
                  Añadir manualmente (Modo Libre)
                </Button>
              </motion.div>
            )}

            {/* Resultados */}
            {!sinResultados && resultados.length > 0 && (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-stone-500">
                    <span className="font-semibold text-stone-700">
                      {resultados.length}
                    </span>{" "}
                    productos · precios de{" "}
                    <span className="text-emerald-700 font-medium">
                      Soysuper
                    </span>
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setManualAbierto(true)}
                    className="text-stone-600 border-stone-200"
                  >
                    <PackagePlus className="w-3.5 h-3.5 mr-1.5" />
                    Modo Libre
                  </Button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {resultados.map((p) => {
                    const enCarrito = carrito.some((c) => c.id === p.id);
                    return (
                      <ProductCard
                        key={p.id}
                        producto={p}
                        enCarrito={enCarrito}
                        onAdd={() => anyadirAlCarrito(p)}
                      />
                    );
                  })}
                </div>
              </>
            )}

            {/* Estado inicial (sin buscar todavía) */}
            {!buscado && !cargando && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 mb-4">
                  <Search className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-semibold text-stone-800">
                  Busca cualquier producto
                </h2>
                <p className="text-stone-500 mt-1.5 max-w-md mx-auto">
                  Escribe el nombre de un producto y obtendremos los precios
                  reales de Soysuper.com en segundos.
                </p>
                {/* Sugerencias rápidas */}
                <div className="flex flex-wrap justify-center gap-2 mt-5">
                  {["Leche", "Pan", "Aceite de oliva", "Huevos", "Galletas", "Yogur"].map(
                    (s) => (
                      <button
                        key={s}
                        onClick={() => setQuery(s)}
                        className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-sm text-stone-600 hover:border-emerald-400 hover:text-emerald-700 transition-colors"
                      >
                        {s}
                      </button>
                    )
                  )}
                </div>
              </motion.div>
            )}

            {/* Aviso de error discreto */}
            {error && resultados.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                Algunos resultados pueden no estar actualizados.
              </div>
            )}
          </section>

          {/* Columna de la lista de la compra (desktop) */}
          <aside className="hidden lg:block lg:sticky lg:top-[88px] lg:h-[calc(100vh-180px)]">
            <ShoppingList
              carrito={carrito}
              total={total()}
              onCambiar={cambiarCantidad}
              onQuitar={quitarProducto}
              onVaciar={vaciarCarrito}
            />
          </aside>
        </div>
      </main>

      {/* ── Footer sticky con total ───────────────────────────────── */}
      <Footer
        total={total()}
        unidades={unidades()}
        onAbrirLista={() => setPanelListaAbierto(true)}
        mostrarBotonLista={carrito.length > 0}
      />

      {/* ── Sheet de la lista (móvil) ─────────────────────────────── */}
      <Sheet
        open={panelListaAbierto}
        onOpenChange={setPanelListaAbierto}
      >
        <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
          <SheetHeader className="px-4 py-3 border-b border-stone-200">
            <SheetTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-emerald-600" />
              Mi lista de la compra
            </SheetTitle>
            <SheetDescription className="sr-only">
              Gestiona los productos de tu lista de la compra.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 min-h-0 p-3">
            <ShoppingList
              carrito={carrito}
              total={total()}
              onCambiar={cambiarCantidad}
              onQuitar={quitarProducto}
              onVaciar={vaciarCarrito}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* ── Diálogo Modo Libre ────────────────────────────────────── */}
      <ManualAddDialog
        abierto={manualAbierto}
        onCerrar={() => setManualAbierto(false)}
        onGuardar={guardarManual}
        supermercadoNombre={supermercado.nombre}
        nombreSugerido={query}
      />
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Footer sticky con el total en tiempo real
// ──────────────────────────────────────────────────────────────────────────

function Footer({
  total,
  unidades,
  onAbrirLista,
  mostrarBotonLista,
}: {
  total: number;
  unidades: number;
  onAbrirLista: () => void;
  mostrarBotonLista: boolean;
}) {
  return (
    <footer className="sticky bottom-0 z-30 bg-white border-t border-stone-200 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-stone-400 leading-none">
              Total de la compra
            </p>
            <p className="text-2xl font-bold text-stone-900 leading-tight">
              {total.toFixed(2).replace(".", ",")}
              <span className="text-base font-semibold text-stone-500">€</span>
            </p>
          </div>
          {unidades > 0 && (
            <Badge className="bg-stone-900 text-white hover:bg-stone-900 ml-1">
              {unidades} {unidades === 1 ? "producto" : "productos"}
            </Badge>
          )}
        </div>

        {mostrarBotonLista && (
          <Button
            onClick={onAbrirLista}
            className="lg:hidden bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <ShoppingCart className="w-4 h-4 mr-1.5" />
            Ver lista
          </Button>
        )}
        {!mostrarBotonLista && (
          <p className="text-xs text-stone-400 hidden sm:block">
            Precios extraídos en vivo de soysuper.com
          </p>
        )}
      </div>
    </footer>
  );
}
