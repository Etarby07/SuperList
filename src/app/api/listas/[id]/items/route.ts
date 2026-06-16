/**
 * /api/listas/[id]/items
 * POST -> añade un producto (de Soysuper o manual) a una lista,
 *         registrando qué usuario lo añadió.
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: listaId } = await params;
    const body = await request.json();
    const {
      nombre,
      marca,
      precio,
      precioTexto,
      precioUnitario,
      imagen,
      url,
      supermercado,
      origen,
      addedById,
    } = body ?? {};

    if (!nombre || typeof nombre !== "string" || !nombre.trim()) {
      return NextResponse.json(
        { ok: false, error: "El nombre del producto es obligatorio." },
        { status: 400 }
      );
    }
    if (!addedById || typeof addedById !== "string") {
      return NextResponse.json(
        { ok: false, error: "Debes indicar quién añade el producto." },
        { status: 400 }
      );
    }

    // Verificar que la lista existe.
    const lista = await db.lista.findUnique({ where: { id: listaId } });
    if (!lista) {
      return NextResponse.json(
        { ok: false, error: "La lista no existe." },
        { status: 404 }
      );
    }

    const item = await db.itemLista.create({
      data: {
        listaId,
        nombre: nombre.trim().slice(0, 120),
        marca: typeof marca === "string" ? marca.slice(0, 60) : "",
        precio: typeof precio === "number" && !isNaN(precio) ? precio : 0,
        precioTexto: typeof precioTexto === "string" ? precioTexto.slice(0, 60) : "",
        precioUnitario:
          typeof precioUnitario === "string" ? precioUnitario.slice(0, 60) : "",
        imagen: typeof imagen === "string" ? imagen.slice(0, 500) : "",
        url: typeof url === "string" ? url.slice(0, 300) : "",
        supermercado: typeof supermercado === "string" ? supermercado.slice(0, 40) : "",
        origen: origen === "soysuper" ? "soysuper" : "manual",
        addedById,
      },
      include: {
        addedBy: {
          select: { id: true, nombre: true, emoji: true, foto: true, color: true },
        },
      },
    });

    // Actualizar updatedAt de la lista para que suba en los listados recientes.
    await db.lista.update({
      where: { id: listaId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (error) {
    console.error("[api/listas items POST]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo añadir el producto." },
      { status: 500 }
    );
  }
}
