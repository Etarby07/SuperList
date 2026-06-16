/**
 * /api/usuarios/[id]
 * PUT    -> actualiza un usuario (nombre, emoji, foto, color)
 * DELETE -> elimina un usuario (y sus listas/items en cascada)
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
    const { nombre, emoji, foto, color } = body ?? {};

    const data: Record<string, unknown> = {};
    if (typeof nombre === "string" && nombre.trim()) {
      data.nombre = nombre.trim().slice(0, 40);
    }
    if (typeof emoji === "string") {
      data.emoji = emoji.slice(0, 8);
    }
    if (typeof color === "string") {
      data.color = color;
    }
    if (foto === null) {
      data.foto = null;
    } else if (typeof foto === "string" && foto.startsWith("data:image")) {
      if (foto.length > 700_000) {
        return NextResponse.json(
          { ok: false, error: "La foto es demasiado grande (máx. ~512 KB)." },
          { status: 400 }
        );
      }
      data.foto = foto;
    }

    const usuario = await db.usuario.update({
      where: { id },
      data,
      select: {
        id: true,
        nombre: true,
        emoji: true,
        foto: true,
        color: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ ok: true, usuario });
  } catch (error) {
    console.error("[api/usuarios PUT]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo actualizar el usuario." },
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
    await db.usuario.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/usuarios DELETE]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo eliminar el usuario." },
      { status: 500 }
    );
  }
}
