import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import { Prisma, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getOrSyncCurrentUser } from "@/lib/auth-sync";

function parseRole(role?: string): Role {
  if (role === Role.ADMIN) return Role.ADMIN;
  return Role.KASIR;
}

async function syncUserToClerk(params: {
  email?: string;
  name: string;
  password?: string;
  role: Role;
}) {
  const email = params.email?.trim().toLowerCase();
  if (!email || !email.includes("@")) return { synced: false };

  try {
    const client = await clerkClient();
    const list = await client.users.getUserList({ emailAddress: [email] });
    const [firstName, ...rest] = params.name.trim().split(/\s+/);
    const lastName = rest.join(" ") || undefined;

    if (list.data.length > 0) {
      const existing = list.data[0];
      await client.users.updateUser(existing.id, {
        firstName: firstName || undefined,
        lastName,
        ...(params.password
          ? { password: params.password, skipPasswordChecks: true }
          : {}),
        publicMetadata: {
          ...(existing.publicMetadata || {}),
          role: params.role,
        },
      });
      return { synced: true, clerkUserId: existing.id };
    }

    if (params.password) {
      const created = await client.users.createUser({
        emailAddress: [email],
        firstName: firstName || undefined,
        lastName,
        password: params.password,
        skipPasswordChecks: true,
        publicMetadata: { role: params.role },
      });
      return { synced: true, clerkUserId: created.id };
    }
  } catch (err) {
    console.warn("Sinkronisasi Clerk dilewati:", err);
  }
  return { synced: false };
}

export async function GET() {
  try {
    const current = await getOrSyncCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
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
    const current = await getOrSyncCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
    }
    if (current.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Hanya Pemilik Toko (ADMIN) yang dapat menambahkan akun." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { username, name, password, role, email } = body;

    if (!username || !password || !name) {
      return NextResponse.json(
        { error: "Username/Email, nama, dan kata sandi wajib diisi" },
        { status: 400 }
      );
    }

    const parsedRole = parseRole(role);
    const passwordHash = await bcrypt.hash(String(password), 10);

    const newUser = await prisma.user.create({
      data: {
        username: String(username).trim(),
        name: String(name).trim(),
        passwordHash,
        role: parsedRole,
      },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    const loginEmail =
      (email && String(email).includes("@") ? String(email) : undefined) ||
      (String(username).includes("@") ? String(username) : undefined);

    const clerkSync = await syncUserToClerk({
      email: loginEmail,
      name: newUser.name,
      password: String(password),
      role: parsedRole,
    });

    return NextResponse.json(
      { user: newUser, clerkSynced: clerkSync.synced },
      { status: 201 }
    );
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
    const current = await getOrSyncCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
    }
    if (current.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Hanya Pemilik Toko (ADMIN) yang dapat mengubah akun." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id, username, name, role, password, email } = body;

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

    const loginEmail =
      (email && String(email).includes("@") ? String(email) : undefined) ||
      (updatedUser.username.includes("@") ? updatedUser.username : undefined);

    if (loginEmail) {
      await syncUserToClerk({
        email: loginEmail,
        name: updatedUser.name,
        password: password ? String(password) : undefined,
        role: updatedUser.role,
      });
    }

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
    const current = await getOrSyncCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
    }
    if (current.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Hanya Pemilik Toko (ADMIN) yang dapat menghapus akun." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "ID pengguna wajib diisi" },
        { status: 400 }
      );
    }

    if (current.id === id) {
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
