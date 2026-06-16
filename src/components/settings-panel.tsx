"use client";

import { motion } from "framer-motion";
import {
  Settings,
  Sun,
  Moon,
  Monitor,
  Type,
  LayoutGrid,
  Image as ImageIcon,
  Euro,
  Palette,
  Vibrate,
  ShieldCheck,
  RotateCcw,
  X,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAjustes, COLORES_ACENTO } from "@/lib/ajustes";
import type { Tema, TamanoFuente, Densidad, FormatoPrecio, ColorAcento } from "@/lib/ajustes";

/**
 * Panel de ajustes de la interfaz (drawer lateral).
 * Permite personalizar tema, fuente, densidad, color de acento, etc.
 */
export function SettingsPanel({
  abierto,
  onCerrar,
}: {
  abierto: boolean;
  onCerrar: () => void;
}) {
  const a = useAjustes();

  return (
    <Sheet open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto scrollbar-custom">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" style={{ color: "var(--accent-color)" }} />
            Ajustes de interfaz
          </SheetTitle>
          <SheetDescription>
            Personaliza la apariencia y el comportamiento. Tus preferencias se
            guardan en este dispositivo.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-4">
          {/* Tema */}
          <Seccion titulo="Tema" icon={<Sun className="w-4 h-4" />}>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: "claro", label: "Claro", icon: <Sun className="w-4 h-4" /> },
                { id: "oscuro", label: "Oscuro", icon: <Moon className="w-4 h-4" /> },
                { id: "sistema", label: "Auto", icon: <Monitor className="w-4 h-4" /> },
              ] as { id: Tema; label: string; icon: React.ReactNode }[]).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => a.setTema(opt.id)}
                  className={`flex flex-col items-center gap-1.5 px-2 py-3 rounded-xl border text-xs font-medium transition-all ${
                    a.tema === opt.id
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card hover:bg-muted"
                  }`}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>
          </Seccion>

          {/* Color de acento */}
          <Seccion titulo="Color de acento" icon={<Palette className="w-4 h-4" />}>
            <div className="grid grid-cols-6 gap-2">
              {(Object.keys(COLORES_ACENTO) as ColorAcento[]).map((c) => (
                <button
                  key={c}
                  onClick={() => a.setColorAcento(c)}
                  className={`aspect-square rounded-xl flex items-center justify-center transition-all ${
                    a.colorAcento === c
                      ? "ring-2 ring-offset-2 ring-offset-background scale-110"
                      : "hover:scale-105"
                  }`}
                  style={{ backgroundColor: COLORES_ACENTO[c].hex }}
                  title={COLORES_ACENTO[c].nombre}
                  aria-label={COLORES_ACENTO[c].nombre}
                >
                  {a.colorAcento === c && (
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </Seccion>

          {/* Tamaño de fuente */}
          <Seccion titulo="Tamaño de texto" icon={<Type className="w-4 h-4" />}>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: "pequeno", label: "Pequeño", size: "text-xs" },
                { id: "mediano", label: "Mediano", size: "text-sm" },
                { id: "grande", label: "Grande", size: "text-base" },
              ] as { id: TamanoFuente; label: string; size: string }[]).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => a.setTamanoFuente(opt.id)}
                  className={`flex flex-col items-center gap-1 px-2 py-3 rounded-xl border transition-all ${
                    a.tamanoFuente === opt.id
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card hover:bg-muted"
                  }`}
                >
                  <span className={`font-bold ${opt.size}`}>Aa</span>
                  <span className="text-[10px] opacity-70">{opt.label}</span>
                </button>
              ))}
            </div>
          </Seccion>

          {/* Densidad */}
          <Seccion titulo="Densidad" icon={<LayoutGrid className="w-4 h-4" />}>
            <div className="grid grid-cols-2 gap-2">
              {([
                { id: "comoda", label: "Cómoda", desc: "Más espacio" },
                { id: "compacta", label: "Compacta", desc: "Más productos" },
              ] as { id: Densidad; label: string; desc: string }[]).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => a.setDensidad(opt.id)}
                  className={`flex flex-col items-start gap-0.5 px-3 py-3 rounded-xl border text-left transition-all ${
                    a.densidad === opt.id
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card hover:bg-muted"
                  }`}
                >
                  <span className="text-sm font-medium">{opt.label}</span>
                  <span className="text-[10px] opacity-70">{opt.desc}</span>
                </button>
              ))}
            </div>
          </Seccion>

          {/* Formato de precio */}
          <Seccion titulo="Formato de precio" icon={<Euro className="w-4 h-4" />}>
            <div className="grid grid-cols-2 gap-2">
              {([
                { id: "coma", label: "1,99€" },
                { id: "punto", label: "1.99€" },
              ] as { id: FormatoPrecio; label: string }[]).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => a.setFormatoPrecio(opt.id)}
                  className={`px-3 py-3 rounded-xl border text-base font-bold transition-all ${
                    a.formatoPrecio === opt.id
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card hover:bg-muted"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </Seccion>

          {/* Interruptores */}
          <Seccion titulo="Opciones" icon={<ShieldCheck className="w-4 h-4" />}>
            <div className="space-y-1">
              <Toggle
                icon={<ImageIcon className="w-4 h-4" />}
                label="Mostrar imágenes"
                desc="Fotos de los productos en los resultados"
                checked={a.mostrarImagenes}
                onChange={a.setMostrarImagenes}
              />
              <Toggle
                icon={<Vibrate className="w-4 h-4" />}
                label="Vibración (móvil)"
                desc="Vibra al añadir un producto"
                checked={a.vibracion}
                onChange={a.setVibracion}
              />
              <Toggle
                icon={<ShieldCheck className="w-4 h-4" />}
                label="Confirmar borrado"
                desc="Pide confirmación al eliminar"
                checked={a.confirmarBorrado}
                onChange={a.setConfirmarBorrado}
              />
            </div>
          </Seccion>

          {/* Restablecer */}
          <Button
            variant="outline"
            onClick={() => {
              if (confirm("¿Restablecer los ajustes a los valores por defecto?")) {
                a.reset();
              }
            }}
            className="w-full text-muted-foreground"
          >
            <RotateCcw className="w-4 h-4 mr-1.5" />
            Restablecer ajustes
          </Button>
        </div>

        <div className="mt-6 pt-4 border-t border-border">
          <Button onClick={onCerrar} className="w-full">
            <X className="w-4 h-4 mr-1.5" />
            Cerrar
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Seccion({
  titulo,
  icon,
  children,
}: {
  titulo: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2.5">
        <span className="text-muted-foreground">{icon}</span>
        <h3 className="text-sm font-semibold">{titulo}</h3>
      </div>
      {children}
    </div>
  );
}

function Toggle({
  icon,
  label,
  desc,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="flex items-start gap-2.5 flex-1 min-w-0">
        <span className="text-muted-foreground mt-0.5">{icon}</span>
        <div className="min-w-0">
          <Label className="text-sm font-medium cursor-pointer">{label}</Label>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
