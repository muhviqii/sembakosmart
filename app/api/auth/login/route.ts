import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE,
  signSessionToken,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const username = String(body?.username || "").trim();
    const password = String(body?.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    // Jika database baru masih kosong (0 user), buat akun default Pemilik & Kasir agar tidak terkunci
    const totalUsers = await prisma.user.count();
    if (totalUsers === 0) {
      const [adminHash, kasirHash] = await Promise.all([
        bcrypt.hash("admin123", 10),
        bcrypt.hash("kasir123", 10),
      ]);
      await prisma.user.createMany({
        data: [
          {
            username: "syarif",
            passwordHash: adminHash,
            name: "Syarif (Pemilik Toko)",
            role: Role.ADMIN,
          },
          {
            username: "kasir",
            passwordHash: kasirHash,
            name: "Kasir Berkah Jaya",
            role: Role.KASIR,
          },
        ],
        skipDuplicates: true,
      });
    }

    const user = await prisma.user.findFirst({
      where: {
        username: {
          equals: username,
          mode: "insensitive",
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Username atau kata sandi salah." },
        { status: 401 }
      );
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      return NextResponse.json(
        { error: "Username atau kata sandi salah." },
        { status: 401 }
      );
    }

    const token = await signSessionToken({
      userId: user.id,
      username: user.username,
      name: user.name,
      role: user.role === Role.ADMIN ? "ADMIN" : "KASIR",
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
      },
    });

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });

    return response;
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json(
      {
        error:
          "Gagal terhubung ke database. Pastikan server database aktif dan DATABASE_URL sudah benar.",
      },
      { status: 500 }
    );
  }
}
