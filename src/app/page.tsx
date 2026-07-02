"use client";

import { useEffect, useState, useCallback, useRef } from "react";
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
  Settings,
  Menu,
  ListChecks,
  Eye,
  PencilLine,
  Receipt,
  ChevronDown,
  Check,
} from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { useAtajos } from "@/hooks/use-atajos";
import type { Usuario, Lista, RespuestaBusqueda, Supermercado } from "@/lib/types";
import { SUPERMERCADOS, supermercadoPorNombre } from "@/lib/types";
import { WelcomeScreen } from "@/components/welcome-screen";
import { ProductCard } from "@/components/product-card";
import { ShoppingList } from "@/components/shopping-list";
import { ListView } from "@/components/list-view";
import { ManualAddDialog } from "@/components/manual-add-dialog";
import { ListManager } from "@/components/list-manager";
import { SettingsPanel } from "@/components/settings-panel";
import { Avatar } from "@/components/avatar";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useAjustes, formatearPrecio } from "@/lib/ajustes";
import {
  aplicarAccentSupermercado,
  limpiarAccentSupermercado,
} from "@/components/ajustes-provider";

const CLAVE_SESION = "listasmart-usuario-actual";
const CLAVE_MODO = "listasmart-modo"; // "vista" | "edicion"
const CLAVE_SUPER = "listasmart-supermercado";

export default function Home() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const inputBusquedaRef = useRef<HTMLInputElement>(null);

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [listas, setListas] = useState<Lista[]>([]);
  const [listaActivaId, setListaActivaId] = useState<string | null>(null);
  const [cargandoListas, setCargandoListas] = useState(false);

  // Modo Vista (visualizar/tachar) vs Modo Edición (buscar/añadir).
  const [modo, setModo] = useState<"vista" | "edicion">("vista");

  // Supermercado activo (determina el color de acento de toda la app).
  const [supermercado, setSupermercado] = useState<Supermercado>(
    SUPERMERCADOS[0]
  );

  // Búsqueda.
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 550);
  const [resultados, setResultados] = useState<
    RespuestaBusqueda["productos"]
  >([]);
  const [cargandoBusqueda, setCargandoBusqueda] = useState(false);
  const [buscado, setBuscado] = useState(false);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);

  // UI.
  const [manualAbierto, setManualAbierto] = useState(false);
  const [ajustesAbierto, setAjustesAbierto] = useState(false);
  const [panelListaAbierto, setPanelListaAbierto] = useState(false);
  const [panelListasAbierto, setPanelListasAbierto] = useState(false);

  const { toast } = useToast();
  const { formatoPrecio, confirmarBorrado, vibracion } = useAjustes();

  // ── Cargar sesión, modo y supermercado guardados ────────────────────
  useEffect(() => {
    try {
      const u = localStorage.getItem(CLAVE_SESION);
      if (u) setUsuario(JSON.parse(u));
      const m = localStorage.getItem(CLAVE_MODO);
      if (m === "vista" || m === "edicion") setModo(m);
      const sId = localStorage.getItem(CLAVE_SUPER);
      if (sId) {
        const s = SUPERMERCADOS.find((x) => x.id === sId);
        if (s) setSupermercado(s);
      }
    } catch {
      /* ignore */
    }
    setCargandoSesion(false);
  }, []);

  // Aplicar el color de acento del supermercado activo a toda la app.
  useEffect(() => {
    aplicarAccentSupermercado(supermercado.accent, supermercado.accentSoft);
    return () => limpiarAccentSupermercado();
  }, [supermercado]);

  const cambiarModo = (m: "vista" | "edicion") => {
    setModo(m);
    localStorage.setItem(CLAVE_MODO, m);
  };

  const cambiarSupermercado = (s: Supermercado) => {
    setSupermercado(s);
    localStorage.setItem(CLAVE_SUPER, s.id);
  };

  // ── Cargar usuarios ────────────────────────────────────────────────
  const cargarUsuarios = useCallback(async () => {
    try {
      const res = await fetch("/api/usuarios", { cache: "no-store" });
      const data = await res.json();
      if (data.ok) setUsuarios(data.usuarios);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  // ── Cargar listas ──────────────────────────────────────────────────
  const cargarListas = useCallback(async () => {
    setCargandoListas(true);
    try {
      const res = await fetch("/api/listas", { cache: "no-store" });
      const data = await res.json();
      if (data.ok) {
        setListas(data.listas);
        setListaActivaId((prev) => {
          if (prev && data.listas.some((l: Lista) => l.id === prev)) return prev;
          return data.listas[0]?.id ?? null;
        });
      }
    } catch {
      /* ignore */
    } finally {
      setCargandoListas(false);
    }
  }, []);

  useEffect(() => {
    if (usuario) {
      cargarUsuarios();
      cargarListas();
    }
  }, [usuario, cargarListas, cargarUsuarios]);

  // Refresco periódico para colaboración.
  useEffect(() => {
    if (!usuario) return;
    const intervalo = setInterval(() => {
      cargarListas();
      cargarUsuarios();
    }, 8000);
    return () => clearInterval(intervalo);
  }, [usuario, cargarListas, cargarUsuarios]);

  const listaActiva = listas.find((l) => l.id === listaActivaId) ?? null;

  // Al cambiar de lista activa, si está vacía pasamos a edición; si tiene
  // items, a vista por defecto.
  useEffect(() => {
    if (listaActiva && listaActiva.items.length === 0 && modo === "vista") {
      cambiarModo("edicion");
    }
  }, [listaActivaId, listaActiva, modo]);

  const seleccionarUsuario = (u: Usuario) => {
    setUsuario(u);
    localStorage.setItem(CLAVE_SESION, JSON.stringify(u));
  };

  const cerrarSesion = () => {
    setUsuario(null);
    localStorage.removeItem(CLAVE_SESION);
    setListas([]);
    setListaActivaId(null);
  };

  // ── Búsqueda ───────────────────────────────────────────────────────
  const buscar = useCallback(async (termino: string) => {
    if (termino.trim().length < 2) {
      setResultados([]);
      setBuscado(false);
      setErrorBusqueda(null);
      return;
    }
    setCargandoBusqueda(true);
    setErrorBusqueda(null);
    try {
      const res = await fetch(
        `/api/buscar?q=${encodeURIComponent(termino.trim())}&limit=24`
      );
      const data: RespuestaBusqueda = await res.json();
      if (data.ok) {
        setResultados(data.productos);
        setBuscado(true);
      } else {
        setResultados([]);
        setBuscado(true);
        setErrorBusqueda(data.error ?? null);
      }
    } catch (e) {
      setResultados([]);
      setBuscado(true);
      setErrorBusqueda(e instanceof Error ? e.message : "Error de red.");
    } finally {
      setCargandoBusqueda(false);
    }
  }, []);

  useEffect(() => {
    if (debouncedQuery) buscar(debouncedQuery);
    else {
      setResultados([]);
      setBuscado(false);
      setErrorBusqueda(null);
    }
  }, [debouncedQuery, buscar]);

  // ── Añadir producto del scraping ───────────────────────────────────
  const anyadirProducto = useCallback(
    async (p: RespuestaBusqueda["productos"][number]) => {
      if (!listaActiva || !usuario) {
        toast({
          title: "Selecciona una lista",
          description: "Crea o elige una lista antes de añadir productos.",
          variant: "destructive",
        });
        return;
      }
      try {
        const res = await fetch(`/api/listas/${listaActiva.id}/items`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: p.nombre,
            marca: p.marca,
            precio: p.precio,
            precioTexto: p.precioTexto,
            precioUnitario: p.precioUnitario,
            imagen: p.imagen,
            url: p.url,
            supermercado: p.supermercado,
            origen: "soysuper",
            addedById: usuario.id,
          }),
        });
        const data = await res.json();
        if (data.ok) {
          if (vibracion && navigator.vibrate) navigator.vibrate(30);
          toast({
            title: "Producto añadido",
            description: `${p.nombre} · ${formatearPrecio(p.precio, formatoPrecio)}`,
          });
          await cargarListas();
        }
      } catch {
        toast({
          title: "Error",
          description: "No se pudo añadir.",
          variant: "destructive",
        });
      }
    },
    [listaActiva, usuario, toast, vibracion, formatoPrecio, cargarListas]
  );

  // ── Alta manual ────────────────────────────────────────────────────
  const guardarManual = useCallback(
    async (p: { nombre: string; marca: string; precio: number; imagen: string }) => {
      if (!listaActiva || !usuario) return;
      try {
        const res = await fetch(`/api/listas/${listaActiva.id}/items`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...p,
            supermercado: listaActiva.supermercado,
            origen: "manual",
            addedById: usuario.id,
          }),
        });
        const data = await res.json();
        if (data.ok) {
          setManualAbierto(false);
          toast({ title: "Producto manual añadido", description: p.nombre });
          await cargarListas();
        }
      } catch {
        toast({
          title: "Error",
          description: "No se pudo añadir.",
          variant: "destructive",
        });
      }
    },
    [listaActiva, usuario, toast, cargarListas]
  );

  // ── Cambiar cantidad ───────────────────────────────────────────────
  const cambiarCantidad = useCallback(
    async (itemId: string, delta: number) => {
      const item = listaActiva?.items.find((i) => i.id === itemId);
      if (!item) return;
      const nuevaCant = Math.max(0, item.cantidad + delta);
      if (nuevaCant === 0) {
        await fetch(`/api/items/${itemId}`, { method: "DELETE" });
      } else {
        await fetch(`/api/items/${itemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cantidad: nuevaCant }),
        });
      }
      await cargarListas();
    },
    [listaActiva, cargarListas]
  );

  // ── Toggle comprado (Modo Vista) ────────────────────────────────────
  const toggleComprado = useCallback(
    async (itemId: string, comprado: boolean) => {
      if (vibracion && navigator.vibrate) navigator.vibrate(20);
      await fetch(`/api/items/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comprado }),
      });
      await cargarListas();
    },
    [cargarListas, vibracion]
  );

  // ── Desmarcar todos ────────────────────────────────────────────────
  const desmarcarTodos = useCallback(async () => {
    if (!listaActiva) return;
    await Promise.all(
      listaActiva.items
        .filter((i) => i.comprado)
        .map((i) =>
          fetch(`/api/items/${i.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ comprado: false }),
          })
        )
    );
    await cargarListas();
    toast({ title: "Productos desmarcados" });
  }, [listaActiva, cargarListas, toast]);

  const quitarItem = useCallback(
    async (itemId: string) => {
      await fetch(`/api/items/${itemId}`, { method: "DELETE" });
      await cargarListas();
    },
    [cargarListas]
  );

  const vaciarLista = useCallback(async () => {
    if (!listaActiva) return;
    await Promise.all(
      listaActiva.items.map((i) =>
        fetch(`/api/items/${i.id}`, { method: "DELETE" })
      )
    );
    await cargarListas();
    toast({ title: "Lista vaciada" });
  }, [listaActiva, cargarListas, toast]);

  const crearLista = useCallback(
    async (data: {
      nombre: string;
      supermercado: string;
      compradorId: string | null;
      presupuesto: number | null;
    }) => {
      if (!usuario) return;
      try {
        const res = await fetch("/api/listas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, creadorId: usuario.id }),
        });
        const json = await res.json();
        if (json.ok) {
          await cargarListas();
          setListaActivaId(json.lista.id);
          cambiarModo("edicion");
          toast({ title: "Lista creada", description: data.nombre });
        }
      } catch {
        toast({
          title: "Error",
          description: "No se pudo crear la lista.",
          variant: "destructive",
        });
      }
    },
    [usuario, cargarListas, toast]
  );

  const eliminarLista = useCallback(
    async (id: string) => {
      try {
        await fetch(`/api/listas/${id}`, { method: "DELETE" });
        await cargarListas();
        toast({ title: "Lista eliminada" });
      } catch {
        toast({
          title: "Error",
          description: "No se pudo eliminar.",
          variant: "destructive",
        });
      }
    },
    [cargarListas, toast]
  );

  const asignarComprador = useCallback(
    async (usuarioId: string | null) => {
      if (!listaActiva) return;
      try {
        await fetch(`/api/listas/${listaActiva.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ compradorId: usuarioId }),
        });
        await cargarListas();
      } catch {
        /* ignore */
      }
    },
    [listaActiva, cargarListas]
  );

  // ── Atajos de teclado ──────────────────────────────────────────────
  // Cmd/Ctrl+K → enfocar el buscador y cambiar a modo edición.
  // Esc → cerrar diálogos abiertos.
  useAtajos({
    "mod+k": () => {
      if (listaActiva && modo !== "edicion") cambiarModo("edicion");
      setTimeout(() => inputBusquedaRef.current?.focus(), 60);
    },
    escape: () => {
      if (manualAbierto) setManualAbierto(false);
      else if (ajustesAbierto) setAjustesAbierto(false);
      else if (panelListaAbierto) setPanelListaAbierto(false);
      else if (panelListasAbierto) setPanelListasAbierto(false);
      else if (query) setQuery("");
    },
  });

  if (cargandoSesion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <WelcomeScreen
          onSelect={seleccionarUsuario}
          onAbrirAjustes={() => setAjustesAbierto(true)}
        />
        <FooterSimple
          onAbrirAjustes={() => setAjustesAbierto(true)}
          mostrarAjustes
        />
        <SettingsPanel
          abierto={ajustesAbierto}
          onCerrar={() => setAjustesAbierto(false)}
        />
      </div>
    );
  }

  const sinResultados =
    buscado && resultados.length === 0 && !cargandoBusqueda;
  const total = listaActiva?.total ?? 0;
  const unidades = listaActiva?.unidades ?? 0;
  const comprados = listaActiva?.items.filter((i) => i.comprado).length ?? 0;

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Cabecera ──────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-background/70 backdrop-blur-xl border-b border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
          {/* Botón menú listas (móvil) */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden flex-shrink-0 h-9 w-9 text-muted-foreground"
            onClick={() => setPanelListasAbierto(true)}
            aria-label="Ver listas"
          >
            <Menu className="w-5 h-5" />
          </Button>

          {/* Logo */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <span
              className="flex items-center justify-center w-9 h-9 rounded-xl text-white shadow-soft transition-all duration-200"
              style={{ backgroundColor: "var(--accent-color)" }}
            >
              <Store className="w-4 h-4" />
            </span>
            <span className="font-bold hidden sm:block tracking-tight">
              SuperList
            </span>
          </div>

          {/* Selector supermercado con logo visual */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="hidden sm:flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-xl border border-border bg-card hover:bg-muted/50 transition-all duration-200">
                <span
                  className="flex items-center justify-center w-6 h-6 rounded-lg text-white text-[11px] font-bold flex-shrink-0"
                  style={{ backgroundColor: supermercado.accent }}
                >
                  {supermercado.id === "mercadona" ? "M" :
                   supermercado.id === "carrefour" ? "C" :
                   supermercado.id === "dia" ? "D" :
                   supermercado.id === "lidl" ? "L" :
                   supermercado.id === "alcampo" ? "A" :
                   supermercado.id === "eroski" ? "E" :
                   supermercado.id === "consum" ? "C" : "S"}
                </span>
                <span className="text-sm font-medium">
                  {supermercado.nombre}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                Supermercado
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {SUPERMERCADOS.map((s) => (
                <DropdownMenuItem
                  key={s.id}
                  onClick={() => cambiarSupermercado(s)}
                  className="cursor-pointer gap-2.5"
                >
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-lg text-white text-[11px] font-bold flex-shrink-0"
                    style={{ backgroundColor: s.accent }}
                  >
                    {s.id === "mercadona" ? "M" :
                     s.id === "carrefour" ? "C" :
                     s.id === "dia" ? "D" :
                     s.id === "lidl" ? "L" :
                     s.id === "alcampo" ? "A" :
                     s.id === "eroski" ? "E" :
                     s.id === "consum" ? "C" : "S"}
                  </span>
                  <span className="flex-1">{s.nombre}</span>
                  {supermercado.id === s.id && (
                    <Check
                      className="w-4 h-4"
                      style={{ color: "var(--accent-color)" }}
                    />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Espaciador */}
          <div className="flex-1" />

          {/* Usuario */}
          <button
            className="flex items-center gap-2 h-9 pl-1 pr-3 rounded-full bg-card border border-border hover:bg-muted/50 transition-all duration-200"
            title={usuario.nombre}
          >
            <Avatar usuario={usuario} size="sm" />
            <span className="text-sm font-semibold hidden sm:block">
              {usuario.nombre}
            </span>
          </button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setAjustesAbierto(true)}
            aria-label="Ajustes"
            className="text-muted-foreground hover:text-foreground h-9 w-9"
          >
            <Settings className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={cerrarSesion}
            className="text-muted-foreground hover:text-red-600 hover:bg-red-50 h-9 w-9"
            aria-label="Cambiar usuario"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* ── Contenido principal ──────────────────────────────────── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Columna izquierda: gestor de listas (desktop) */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-[72px]">
              <ListManager
                listas={listas}
                usuarioActual={usuario}
                listaActivaId={listaActivaId}
                onSeleccionar={setListaActivaId}
                onCrear={crearLista}
                onEliminar={eliminarLista}
                confirmarBorrado={confirmarBorrado}
              />
            </div>
          </aside>

          {/* Columna central */}
          <section className="lg:col-span-9 space-y-4">
            {!listaActiva ? (
              <div className="text-center py-20 bg-card border border-dashed border-border rounded-2xl">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    color: "var(--accent-color)",
                  }}
                >
                  <ListChecks className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-semibold">No hay lista seleccionada</h2>
                <p className="text-muted-foreground mt-1.5 mb-4">
                  Crea una lista para empezar a añadir productos.
                </p>
                <Button
                  onClick={() => setPanelListasAbierto(true)}
                  className="lg:hidden text-white"
                  style={{ backgroundColor: "var(--accent-color)" }}
                >
                  <Menu className="w-4 h-4 mr-1.5" />
                  Ver listas
                </Button>
              </div>
            ) : (
              <>
                {/* ── Toggle Modo Vista / Edición ─────────────────── */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
                    <h1 className="text-xl sm:text-2xl font-bold truncate">
                      {listaActiva.nombre}
                    </h1>
                    <Badge variant="secondary" className="hidden sm:inline-flex">
                      {listaActiva.supermercado}
                    </Badge>
                  </div>

                  {/* Segmento de modo */}
                  <div className="flex items-center bg-card border border-border rounded-xl p-1">
                    <button
                      onClick={() => cambiarModo("vista")}
                      className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        modo === "vista"
                          ? "text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      style={
                        modo === "vista"
                          ? { backgroundColor: "var(--accent-color)" }
                          : undefined
                      }
                    >
                      <Eye className="w-4 h-4" />
                      <span className="hidden sm:inline">Vista</span>
                    </button>
                    <button
                      onClick={() => cambiarModo("edicion")}
                      className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        modo === "edicion"
                          ? "text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      style={
                        modo === "edicion"
                          ? { backgroundColor: "var(--accent-color)" }
                          : undefined
                      }
                    >
                      <PencilLine className="w-4 h-4" />
                      <span className="hidden sm:inline">Editar</span>
                    </button>
                  </div>
                </div>

                {/* ── Contenido según modo ────────────────────────── */}
                <AnimatePresence mode="wait">
                  {modo === "vista" ? (
                    <motion.div
                      key="vista"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ListView
                        lista={listaActiva}
                        usuarios={usuarios}
                        usuarioActual={usuario}
                        onToggleComprado={toggleComprado}
                        onQuitar={quitarItem}
                        onDesmarcarTodo={desmarcarTodos}
                        onAsignarComprador={asignarComprador}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="edicion"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="grid grid-cols-1 lg:grid-cols-5 gap-4"
                    >
                      {/* Buscador + resultados */}
                      <div className="lg:col-span-3 space-y-4">
                        {/* Buscador */}
                        <div className="relative">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none z-10" />
                          <Input
                            ref={inputBusquedaRef}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Buscar en Soysuper..."
                            className="pl-12 pr-20 h-14 text-base rounded-2xl shadow-sm focus-visible:ring-2 relative"
                          />
                          {/* Indicador del atajo ⌘K */}
                          {!query && !cargandoBusqueda && (
                            <kbd className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 items-center gap-0.5 h-7 px-2 rounded-md bg-muted text-[11px] font-medium text-muted-foreground border border-border pointer-events-none">
                              <span className="text-[10px]">⌘</span>K
                            </kbd>
                          )}
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 z-10">
                            {cargandoBusqueda && (
                              <Loader2
                                className="w-5 h-5 animate-spin"
                                style={{ color: "var(--accent-color)" }}
                              />
                            )}
                            {query && !cargandoBusqueda && (
                              <button
                                onClick={() => setQuery("")}
                                className="text-muted-foreground hover:text-foreground p-1"
                                aria-label="Limpiar"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Cargando */}
                        {cargandoBusqueda && resultados.length === 0 && (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {Array.from({ length: 6 }).map((_, i) => (
                              <div
                                key={i}
                                className="bg-card border border-border rounded-2xl overflow-hidden"
                              >
                                <div className="aspect-square bg-muted animate-pulse" />
                                <div className="p-3 space-y-2">
                                  <div className="h-3 w-1/3 bg-muted rounded animate-pulse" />
                                  <div className="h-4 w-2/3 bg-muted rounded animate-pulse" />
                                  <div className="h-8 bg-muted rounded animate-pulse" />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Sin resultados */}
                        {sinResultados && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-card border border-amber-200 dark:border-amber-900/50 rounded-2xl p-6 text-center"
                          >
                            <div
                              className="inline-flex items-center justify-center w-14 h-14 rounded-full mb-3"
                              style={{
                                backgroundColor: "var(--accent-soft)",
                                color: "var(--accent-color)",
                              }}
                            >
                              <ScanSearch className="w-7 h-7" />
                            </div>
                            <h3 className="font-semibold text-lg">
                              No encontramos resultados
                              {query && (
                                <span className="text-muted-foreground font-normal">
                                  {" "}
                                  para “{query}”
                                </span>
                              )}
                            </h3>
                            <p className="text-sm text-muted-foreground mt-1.5 max-w-md mx-auto">
                              {errorBusqueda
                                ? "Hubo un problema al conectar con Soysuper. Puedes añadir el producto manualmente."
                                : "Soysuper no devolvió coincidencias. Activa el Modo Libre y añádelo a mano."}
                            </p>
                            <Button
                              onClick={() => setManualAbierto(true)}
                              className="mt-4 text-white"
                              style={{ backgroundColor: "var(--accent-color)" }}
                            >
                              <PackagePlus className="w-4 h-4 mr-1.5" />
                              Añadir manualmente
                            </Button>
                          </motion.div>
                        )}

                        {/* Resultados */}
                        {!sinResultados && resultados.length > 0 && (
                          <>
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-muted-foreground">
                                <span className="font-semibold text-foreground">
                                  {resultados.length}
                                </span>{" "}
                                productos ·{" "}
                                <span style={{ color: "var(--accent-color)" }}>
                                  Soysuper
                                </span>
                              </p>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setManualAbierto(true)}
                                className="text-muted-foreground"
                              >
                                <PackagePlus className="w-3.5 h-3.5 mr-1.5" />
                                Modo Libre
                              </Button>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                              {resultados.map((p) => {
                                const enLista = listaActiva.items.some(
                                  (i) =>
                                    i.nombre === p.nombre &&
                                    i.marca === p.marca
                                );
                                return (
                                  <ProductCard
                                    key={p.id}
                                    producto={p}
                                    enCarrito={!!enLista}
                                    onAdd={() => anyadirProducto(p)}
                                  />
                                );
                              })}
                            </div>
                          </>
                        )}

                        {/* Estado inicial */}
                        {!buscado && !cargandoBusqueda && (
                          <div className="text-center py-12">
                            <div
                              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
                              style={{
                                backgroundColor: "var(--accent-soft)",
                                color: "var(--accent-color)",
                              }}
                            >
                              <Search className="w-8 h-8" />
                            </div>
                            <h2 className="text-lg font-semibold">
                              Busca cualquier producto
                            </h2>
                            <p className="text-muted-foreground mt-1.5 max-w-md mx-auto text-sm">
                              Escribe y obtendremos los precios reales de
                              Soysuper.com en segundos.
                            </p>
                            <div className="flex flex-wrap justify-center gap-2 mt-5">
                              {[
                                "Leche",
                                "Pan",
                                "Aceite",
                                "Huevos",
                                "Galletas",
                                "Yogur",
                              ].map((s) => (
                                <button
                                  key={s}
                                  onClick={() => setQuery(s)}
                                  className="px-3 py-1.5 rounded-full bg-card border border-border text-sm hover:border-foreground/30 transition-colors"
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Lista de la compra (edición) */}
                      <div className="lg:col-span-2">
                        <div className="lg:sticky lg:top-[72px] lg:h-[calc(100vh-160px)]">
                          <ShoppingList
                            lista={listaActiva}
                            usuarios={usuarios}
                            usuarioActual={usuario}
                            onCambiarCantidad={cambiarCantidad}
                            onQuitar={quitarItem}
                            onVaciar={vaciarLista}
                            onAsignarComprador={asignarComprador}
                            confirmarBorrado={confirmarBorrado}
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </section>
        </div>
      </main>

      {/* ── Footer sticky con total ───────────────────────────────── */}
      <FooterSimple
        total={total}
        unidades={unidades}
        comprados={comprados}
        listaActiva={listaActiva}
        onAbrirLista={() => setPanelListaAbierto(true)}
        mostrarBotonLista={modo === "edicion" && unidades > 0}
        onAbrirAjustes={() => setAjustesAbierto(true)}
      />

      {/* ── Sheet de listas (móvil) ───────────────────────────────── */}
      <Sheet open={panelListasAbierto} onOpenChange={setPanelListasAbierto}>
        <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
          <SheetHeader className="px-4 py-3 border-b border-border flex-row items-center justify-between space-y-0">
            <SheetTitle className="flex items-center gap-2">
              <ListChecks
                className="w-5 h-5"
                style={{ color: "var(--accent-color)" }}
              />
              Mis listas
            </SheetTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setPanelListasAbierto(false)}
              className="h-8 w-8"
            >
              <X className="w-4 h-4" />
            </Button>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-3">
            <ListManager
              listas={listas}
              usuarioActual={usuario}
              listaActivaId={listaActivaId}
              onSeleccionar={(id) => {
                setListaActivaId(id);
                setPanelListasAbierto(false);
              }}
              onCrear={crearLista}
              onEliminar={eliminarLista}
              confirmarBorrado={confirmarBorrado}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* ── Sheet de la lista de la compra (móvil, modo edición) ── */}
      <Sheet open={panelListaAbierto} onOpenChange={setPanelListaAbierto}>
        <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
          <SheetHeader className="px-4 py-3 border-b border-border">
            <SheetTitle className="flex items-center gap-2">
              <ShoppingCart
                className="w-5 h-5"
                style={{ color: "var(--accent-color)" }}
              />
              {listaActiva?.nombre ?? "Lista"}
            </SheetTitle>
            <SheetDescription className="sr-only">
              Productos de la lista de la compra.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 min-h-0 p-3">
            {listaActiva ? (
              <ShoppingList
                lista={listaActiva}
                usuarios={usuarios}
                usuarioActual={usuario}
                onCambiarCantidad={cambiarCantidad}
                onQuitar={quitarItem}
                onVaciar={vaciarLista}
                onAsignarComprador={asignarComprador}
                confirmarBorrado={confirmarBorrado}
              />
            ) : (
              <p className="text-center text-muted-foreground py-10">
                Selecciona una lista.
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <ManualAddDialog
        key={`manual-${manualAbierto}`}
        abierto={manualAbierto}
        onCerrar={() => setManualAbierto(false)}
        onGuardar={guardarManual}
        supermercadoNombre={listaActiva?.supermercado ?? "la lista"}
        nombreSugerido={query}
      />

      <SettingsPanel
        abierto={ajustesAbierto}
        onCerrar={() => setAjustesAbierto(false)}
      />
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Footer sticky con el total en tiempo real
// ──────────────────────────────────────────────────────────────────────────

function FooterSimple({
  total = 0,
  unidades = 0,
  comprados = 0,
  listaActiva = null,
  onAbrirLista,
  mostrarBotonLista = false,
  onAbrirAjustes,
  mostrarAjustes = false,
}: {
  total?: number;
  unidades?: number;
  comprados?: number;
  listaActiva?: Lista | null;
  onAbrirLista?: () => void;
  mostrarBotonLista?: boolean;
  onAbrirAjustes: () => void;
  mostrarAjustes?: boolean;
}) {
  const { formatoPrecio } = useAjustes();
  return (
    <footer className="sticky bottom-0 z-30 bg-background/95 backdrop-blur-lg border-t border-border shadow-[0_-4px_12px_rgba(0,0,0,0.04)] safe-bottom print:hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="flex items-center justify-center w-10 h-10 rounded-xl flex-shrink-0"
            style={{
              backgroundColor: "var(--accent-soft)",
              color: "var(--accent-color)",
            }}
          >
            <Receipt className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-muted-foreground leading-none truncate">
              {listaActiva
                ? comprados > 0
                  ? `${comprados}/${unidades} comprados · ${listaActiva.nombre}`
                  : listaActiva.nombre
                : "Total"}
            </p>
            <p className="text-xl sm:text-2xl font-bold leading-tight">
              {formatearPrecio(total, formatoPrecio)}
            </p>
          </div>
          {unidades > 0 && (
            <Badge variant="secondary" className="ml-1 hidden sm:inline-flex">
              {unidades} {unidades === 1 ? "ud." : "uds."}
            </Badge>
          )}
          {listaActiva?.comprador && (
            <div className="hidden md:flex items-center gap-1 ml-2 px-2 py-1 rounded-full bg-muted">
              <Avatar usuario={listaActiva.comprador} size="xs" />
              <span className="text-xs text-muted-foreground">
                compra {listaActiva.comprador.nombre}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {mostrarBotonLista && onAbrirLista ? (
            <Button
              onClick={onAbrirLista}
              className="lg:hidden text-white"
              style={{ backgroundColor: "var(--accent-color)" }}
            >
              <ShoppingCart className="w-4 h-4 mr-1.5" />
              Ver lista
            </Button>
          ) : mostrarAjustes ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onAbrirAjustes}
              className="text-muted-foreground"
            >
              <Settings className="w-4 h-4 sm:mr-1.5" />
              <span className="hidden sm:inline">Ajustes</span>
            </Button>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
