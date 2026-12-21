import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { Prisma, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

function parseRole(role?: string): Role {
  if (role === Role.ADMIN) return Role.ADMIN;
  return Role.KASIR;
}

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error("Gagal memuat data pengguna:", error);
    return NextResponse.json(
      { error: "Gagal memuat data pengguna" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, name, password, role } = body;

    if (!username || !password || !name) {
      return NextResponse.json(
        { error: "Username, nama, dan kata sandi wajib diisi" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    const newUser = await prisma.user.create({
      data: {
        username: String(username).trim(),
        name: String(name).trim(),
        passwordHash,
        role: parseRole(role),
      },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user: newUser }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Username sudah digunakan, silakan pilih username lain" },
        { status: 409 }
      );
    }
    console.error("Gagal menambah pengguna:", error);
    return NextResponse.json(
      { error: "Gagal menambah pengguna baru" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, username, name, role, password } = body;

    if (!id) {
      return NextResponse.json(
        { error: "ID pengguna wajib diisi" },
        { status: 400 }
      );
    }

    const updateData: Prisma.UserUpdateInput = {};
    if (username) updateData.username = String(username).trim();
    if (name) updateData.name = String(name).trim();
    if (role) updateData.role = parseRole(role);
    if (password) {
      updateData.passwordHash = await bcrypt.hash(String(password), 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Username sudah digunakan oleh pengguna lain" },
        { status: 409 }
      );
    }
    console.error("Gagal memperbarui pengguna:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui data pengguna" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "ID pengguna wajib diisi" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const session = await verifySessionToken(
      cookieStore.get(SESSION_COOKIE_NAME)?.value
    );
    if (session && session.userId === id) {
      return NextResponse.json(
        { error: "Tidak dapat menghapus akun yang sedang digunakan untuk login." },
        { status: 400 }
      );
    }

    await prisma.user.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Pengguna berhasil dihapus" });
  } catch (error) {
    console.error("Gagal menghapus pengguna:", error);
    return NextResponse.json(
      { error: "Gagal menghapus pengguna" },
      { status: 500 }
    );
  }
}
