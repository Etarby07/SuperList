/**
 * /api/listas/[id]
 * GET    -> obtiene una lista con todos sus items y autores
 * PUT    -> actualiza nombre, supermercado o comprador asignado
 * DELETE -> elimina la lista (y sus items en cascada)
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const lista = await db.lista.findUnique({
      where: { id },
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
    });

    if (!lista) {
      return NextResponse.json(
        { ok: false, error: "Lista no encontrada." },
        { status: 404 }
      );
    }

    const listaConTotal = {
      ...lista,
      total: lista.items.reduce((s, i) => s + i.precio * i.cantidad, 0),
      unidades: lista.items.reduce((s, i) => s + i.cantidad, 0),
    };

    return NextResponse.json({ ok: true, lista: listaConTotal });
  } catch (error) {
    console.error("[api/listas GET id]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo cargar la lista." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { nombre, supermercado, compradorId, presupuesto } = body ?? {};

    const data: Record<string, unknown> = {};
    if (typeof nombre === "string" && nombre.trim()) {
      data.nombre = nombre.trim().slice(0, 60);
    }
    if (typeof supermercado === "string") {
      data.supermercado = supermercado.slice(0, 40);
    }
    // compradorId puede ser null (desasignar) o un id válido.
    if (compradorId === null || typeof compradorId === "string") {
      data.compradorId = compradorId || null;
    }
    // presupuesto: number para fijar, null para quitar.
    if (presupuesto === null) {
      data.presupuesto = null;
    } else if (typeof presupuesto === "number" && presupuesto >= 0) {
      data.presupuesto = presupuesto;
    }

    const lista = await db.lista.update({
      where: { id },
      data,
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
      total: lista.items.reduce((s, i) => s + i.precio * i.cantidad, 0),
      unidades: lista.items.reduce((s, i) => s + i.cantidad, 0),
    };

    return NextResponse.json({ ok: true, lista: listaConTotal });
  } catch (error) {
    console.error("[api/listas PUT id]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo actualizar la lista." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.lista.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/listas DELETE id]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo eliminar la lista." },
      { status: 500 }
    );
  }
}
