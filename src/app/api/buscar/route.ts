/**
 * Endpoint interno de búsqueda por scraping.
 * -------------------------------------------
 * GET /api/buscar?q=leche&limit=24
 *
 * Lanza el motor de scraping (Puppeteer + Soysuper.com) y devuelve los
 * productos encontrados en formato JSON. Si no hay resultados o falla
 * la carga, devuelve un array vacío para que el frontend active el
 * "Modo Libre" (alta manual de productos).
 *
 * Este endpoint es dinámico (no se cachea) porque depende de una
 * búsqueda en vivo en una web externa.
 */

import { NextRequest, NextResponse } from "next/server";
import { buscarEnSoysuper } from "@/lib/scraper";

// Forzar ejecución dinámica en el runtime de Node.js (necesario para Puppeteer).
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const limitParam = searchParams.get("limit");
  const limit = limitParam
    ? Math.min(Math.max(parseInt(limitParam, 10) || 24, 1), 48)
    : 24;

  // Validación mínima: término demasiado corto.
  if (q.length < 2) {
    return NextResponse.json(
      {
        ok: true,
        query: q,
        total: 0,
        productos: [],
        fuente: "soysuper.com",
        mensaje: "Escribe al menos 2 caracteres para buscar.",
      },
      { status: 200 }
    );
  }

  const inicio = Date.now();

  try {
    const resultado = await buscarEnSoysuper(q, limit);
    const ms = Date.now() - inicio;

    return NextResponse.json(
      {
        ok: true,
        query: resultado.query,
        total: resultado.total,
        productos: resultado.productos,
        fuente: resultado.fuente,
        tiempoMs: ms,
        mensaje:
          resultado.total === 0
            ? "No se encontraron productos. Puedes añadirlos manualmente con el Modo Libre."
            : undefined,
      },
      {
        status: 200,
        headers: {
          // No cachear: los precios de Soysuper cambian con frecuencia.
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("[api/buscar] Error:", error);
    return NextResponse.json(
      {
        ok: false,
        query: q,
        total: 0,
        productos: [],
        fuente: "soysuper.com",
        error:
          error instanceof Error
            ? error.message
            : "Error desconocido en el scraping.",
        mensaje:
          "No se pudieron obtener resultados en este momento. Puedes añadir productos manualmente con el Modo Libre.",
      },
      { status: 200 } // 200 para que el frontend active Modo Libre sin error de red.
    );
  }
}
