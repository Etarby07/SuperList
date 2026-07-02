/**
 * /api/listas
 * GET  -> lista todas las listas (con creador, comprador, items y autores)
 * POST -> crea una nueva lista
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const creadorId = searchParams.get("creadorId");

    const listas = await db.lista.findMany({
      where: creadorId ? { creadorId } : undefined,
      include: {
        creador: {
          select: { id: true, nombre: true, emoji: true, foto: true, color: true },
        },
        comprador: {
          select: { id: true, nombre: true, emoji: true, foto: true, color: true },
        },
        items: {
          include: {
            addedBy: {
              select: { id: true, nombre: true, emoji: true, foto: true, color: true },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    // Calcular total y unidades por lista.
    const listasConTotales = listas.map((l) => ({
      ...l,
      total: l.items.reduce((s, i) => s + i.precio * i.cantidad, 0),
      unidades: l.items.reduce((s, i) => s + i.cantidad, 0),
    }));

    return NextResponse.json({ ok: true, listas: listasConTotales });
  } catch (error) {
    console.error("[api/listas GET]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudieron cargar las listas." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nombre, supermercado, creadorId, compradorId, presupuesto } = body ?? {};

    if (!nombre || typeof nombre !== "string" || !nombre.trim()) {
      return NextResponse.json(
        { ok: false, error: "El nombre de la lista es obligatorio." },
        { status: 400 }
      );
    }
    if (!creadorId || typeof creadorId !== "string") {
      return NextResponse.json(
        { ok: false, error: "Debes indicar quién crea la lista." },
        { status: 400 }
      );
    }

    const lista = await db.lista.create({
      data: {
        nombre: nombre.trim().slice(0, 60),
        supermercado:
          typeof supermercado === "string" ? supermercado.slice(0, 40) : "Mercadona",
        presupuesto:
          typeof presupuesto === "number" && presupuesto > 0 ? presupuesto : null,
        creadorId,
        compradorId:
          typeof compradorId === "string" && compradorId ? compradorId : null,
      },
      include: {
        creador: {
          select: { id: true, nombre: true, emoji: true, foto: true, color: true },
        },
        comprador: {
          select: { id: true, nombre: true, emoji: true, foto: true, color: true },
        },
        items: {
          include: {
            addedBy: {
              select: { id: true, nombre: true, emoji: true, foto: true, color: true },
            },
          },
        },
      },
    });

    const listaConTotal = {
      ...lista,
      total: 0,
      unidades: 0,
    };

    return NextResponse.json({ ok: true, lista: listaConTotal }, { status: 201 });
  } catch (error) {
    console.error("[api/listas POST]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo crear la lista." },
      { status: 500 }
    );
  }
}
