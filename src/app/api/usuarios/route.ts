/**
 * /api/usuarios
 * Gestión de usuarios (perfiles editables con foto de perfil).
 * GET  -> lista todos los usuarios
 * POST -> crea un nuevo usuario
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const usuarios = await db.usuario.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        nombre: true,
        emoji: true,
        foto: true,
        color: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ ok: true, usuarios });
  } catch (error) {
    console.error("[api/usuarios GET]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudieron cargar los usuarios." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nombre, emoji, foto, color } = body ?? {};

    if (!nombre || typeof nombre !== "string" || !nombre.trim()) {
      return NextResponse.json(
        { ok: false, error: "El nombre es obligatorio." },
        { status: 400 }
      );
    }

    // Limitar tamaño de la foto base64 para no saturar SQLite (~512 KB).
    let fotoLimpia: string | null = null;
    if (typeof foto === "string" && foto.startsWith("data:image")) {
      if (foto.length > 700_000) {
        return NextResponse.json(
          { ok: false, error: "La foto es demasiado grande (máx. ~512 KB)." },
          { status: 400 }
        );
      }
      fotoLimpia = foto;
    }

    const usuario = await db.usuario.create({
      data: {
        nombre: nombre.trim().slice(0, 40),
        emoji: typeof emoji === "string" ? emoji.slice(0, 8) : "🛒",
        foto: fotoLimpia,
        color: typeof color === "string" ? color : "emerald",
      },
      select: {
        id: true,
        nombre: true,
        emoji: true,
        foto: true,
        color: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ ok: true, usuario }, { status: 201 });
  } catch (error) {
    console.error("[api/usuarios POST]", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo crear el usuario." },
      { status: 500 }
    );
  }
}
