"use client";

import { motion } from "framer-motion";
import { ShoppingBasket, Sparkles, ScanSearch } from "lucide-react";
import { USUARIOS } from "@/lib/types";
import type { Usuario } from "@/lib/types";

/**
 * Pantalla de bienvenida con selección de usuario.
 * Aparece cuando todavía no se ha elegido un perfil.
 */
export function WelcomeScreen({
  onSelect,
}: {
  onSelect: (u: Usuario) => void;
}) {
  return (
    <div className="flex-1 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 mb-5">
            <ShoppingBasket className="w-10 h-10" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-stone-900">
            ListaSmart
          </h1>
          <p className="mt-3 text-lg text-stone-600 max-w-xl mx-auto">
            Tu lista de la compra inteligente con precios reales de{" "}
            <span className="font-semibold text-emerald-700">Soysuper.com</span>
            . Compara, ahorra y compra mejor.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm text-stone-500">
            <span className="inline-flex items-center gap-1.5 bg-white border border-stone-200 rounded-full px-3 py-1.5">
              <ScanSearch className="w-4 h-4 text-emerald-600" />
              Búsqueda en tiempo real
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white border border-stone-200 rounded-full px-3 py-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Modo libre manual
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <p className="text-center text-sm font-medium text-stone-500 uppercase tracking-wider mb-4">
            ¿Quién va a comprar hoy?
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {USUARIOS.map((u, i) => (
              <motion.button
                key={u.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + i * 0.06 }}
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelect(u)}
                className="group flex flex-col items-center gap-3 bg-white border border-stone-200 rounded-2xl p-5 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-600/10 transition-all"
              >
                <span
                  className={`flex items-center justify-center w-16 h-16 rounded-full text-3xl ${u.color} group-hover:scale-110 transition-transform`}
                >
                  {u.emoji}
                </span>
                <span className="font-semibold text-stone-800">{u.nombre}</span>
              </motion.button>
            ))}
          </div>
          <p className="text-center text-xs text-stone-400 mt-6">
            Tus datos se guardan solo en este navegador.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
