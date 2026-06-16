"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PencilLine, PackagePlus } from "lucide-react";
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
 * Diálogo de alta manual de productos (Modo Libre).
 * Se activa cuando la búsqueda de Soysuper no devuelve resultados
 * o cuando el usuario quiere añadir un producto a mano.
 */
export function ManualAddDialog({
  abierto,
  onCerrar,
  onGuardar,
  supermercadoNombre,
  nombreSugerido,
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
  const [nombre, setNombre] = useState(nombreSugerido ?? "");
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
    setNombre("");
    setMarca("");
    setPrecio("");
  };

  return (
    <Dialog
      open={abierto}
      onOpenChange={(o) => {
        if (!o) onCerrar();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-100 text-amber-700">
              <PackagePlus className="w-4 h-4" />
            </span>
            Modo Libre · Añadir producto
          </DialogTitle>
          <DialogDescription>
            No se encontró el producto en Soysuper o prefieres añadirlo a mano.
            Rellena los datos y se incluirá en tu lista de{" "}
            <span className="font-medium text-stone-700">
              {supermercadoNombre}
            </span>
            .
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
            />
          </div>
        </motion.div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button
            onClick={guardar}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <PencilLine className="w-4 h-4 mr-1.5" />
            Añadir a la lista
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
