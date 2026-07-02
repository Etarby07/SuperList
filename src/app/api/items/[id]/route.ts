/**
 * /api/items/[id]
 * PUT    -> actualiza la cantidad (o otros campos) de un item
 * DELETE -> elimina un item de la lista
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { cantidad, comprado } = body ?? {};

    const data: Record<string, unknown> = {};
    if (typeof cantidad === "number" && cantidad >= 0) {
      data.cantidad = Math.floor(cantidad);
    }
    if (typeof comprado === "boolean") {
      data.comprado = comprado;
    }

    const item = await db.itemLista.update({
      where: { id },
      data,
      include: {
        addedBy: {
          select: { id: true, nombre: true, emoji: true, foto: true, color: true },
        },
      },
    });

    return NextResponse.json({ ok: true, item });
  } catch (error) {
    console.error("[api/items PUT]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo actualizar el producto." },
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
    await db.itemLista.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/items DELETE]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo eliminar el producto." },
      { status: 500 }
    );
  }
}
