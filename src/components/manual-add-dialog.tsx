"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PackagePlus } from "lucide-react";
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

/**
 * Diálogo del Modo Libre: alta manual de un producto cuando la búsqueda
 * de Soysuper no devuelve resultados o el usuario prefiere añadirlo a mano.
 * El estado se inicializa desde las props y se reinicia vía `key` en el padre.
 */
export function ManualAddDialog({
  abierto,
  onCerrar,
  onGuardar,
  supermercadoNombre,
  nombreSugerido = "",
}: {
  abierto: boolean;
  onCerrar: () => void;
  onGuardar: (p: {
    nombre: string;
    marca: string;
    precio: number;
    imagen: string;
  }) => void;
  supermercadoNombre: string;
  nombreSugerido?: string;
}) {
  const [nombre, setNombre] = useState(nombreSugerido);
  const [marca, setMarca] = useState("");
  const [precio, setPrecio] = useState("");

  const guardar = () => {
    const precioNum = parseFloat(precio.replace(",", ".")) || 0;
    onGuardar({
      nombre: nombre.trim() || "Producto sin nombre",
      marca: marca.trim(),
      precio: precioNum,
      imagen: "",
    });
  };

  return (
    <Dialog open={abierto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span
              className="flex items-center justify-center w-8 h-8 rounded-lg"
              style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-color)" }}
            >
              <PackagePlus className="w-4 h-4" />
            </span>
            Modo Libre · Añadir producto
          </DialogTitle>
          <DialogDescription>
            No se encontró el producto en Soysuper o prefieres añadirlo a mano.
            Se incluirá en la lista de{" "}
            <span className="font-medium">{supermercadoNombre}</span>.
          </DialogDescription>
        </DialogHeader>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4 py-2"
        >
          <div className="space-y-1.5">
            <Label htmlFor="m-nombre">Nombre del producto</Label>
            <Input
              id="m-nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Pan integral de centeno"
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-marca">Marca (opcional)</Label>
            <Input
              id="m-marca"
              value={marca}
              onChange={(e) => setMarca(e.target.value)}
              placeholder="Ej. Hacendado"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-precio">Precio (€)</Label>
            <Input
              id="m-precio"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="0,00"
              inputMode="decimal"
              onKeyDown={(e) => e.key === "Enter" && guardar()}
            />
          </div>
        </motion.div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button
            onClick={guardar}
            className="text-white"
            style={{ backgroundColor: "var(--accent-color)" }}
          >
            <PackagePlus className="w-4 h-4 mr-1.5" />
            Añadir a la lista
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
