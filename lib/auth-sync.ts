import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { AccountStatus, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export interface SyncedUser {
  id: string;
  username: string;
  name: string;
  role: "ADMIN" | "KASIR";
  status: "ACTIVE" | "PENDING" | "SUSPENDED";
  email?: string;
  imageUrl?: string;
}

const SOLE_OWNER_EMAIL = "pemilik@sembakosmart.id";
const PREAPPROVED_KASIR_EMAILS = new Set(["kasir@sembakosmart.id"]);

export async function getOrSyncCurrentUser(): Promise<SyncedUser | null> {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const primaryEmail =
    clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)
      ?.emailAddress ||
    clerkUser.emailAddresses[0]?.emailAddress ||
    "";

  const normalizedEmail = primaryEmail.trim().toLowerCase();
  const baseUsername =
    clerkUser.username ||
    normalizedEmail ||
    `user_${clerkUser.id.slice(-8)}`;

  const fullName =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim() ||
    clerkUser.username ||
    normalizedEmail.split("@")[0] ||
    "Pengguna SembakoSmart";

  let dbUser = await prisma.user.findFirst({
    where: {
      OR: [
        { username: { equals: baseUsername, mode: "insensitive" } },
        ...(normalizedEmail
          ? [{ username: { equals: normalizedEmail, mode: "insensitive" as const } }]
          : []),
      ],
    },
  });

  if (!dbUser) {
    const isSoleOwner =
      normalizedEmail === SOLE_OWNER_EMAIL ||
      baseUsername.toLowerCase() === "syarif";

    const isPreapprovedKasir =
      PREAPPROVED_KASIR_EMAILS.has(normalizedEmail) ||
      baseUsername.toLowerCase() === "kasir";

    const existingOwnerCount = isSoleOwner
      ? await prisma.user.count({ where: { role: Role.ADMIN } })
      : 1;

    const assignedRole =
      isSoleOwner && existingOwnerCount === 0 ? Role.ADMIN : Role.KASIR;

    const assignedStatus =
      isSoleOwner || isPreapprovedKasir
        ? AccountStatus.ACTIVE
        : AccountStatus.PENDING;

    const randomHash = await bcrypt.hash(`clerk_${clerkUser.id}_${Date.now()}`, 10);
    dbUser = await prisma.user.create({
      data: {
        username: baseUsername,
        name: fullName,
        passwordHash: randomHash,
        role: assignedRole,
        status: assignedStatus,
      },
    });
  } else if (
    (normalizedEmail === SOLE_OWNER_EMAIL || dbUser.username.toLowerCase() === "syarif") &&
    dbUser.status !== AccountStatus.ACTIVE
  ) {
    dbUser = await prisma.user.update({
      where: { id: dbUser.id },
      data: { status: AccountStatus.ACTIVE },
    });
  }

  return {
    id: dbUser.id,
    username: dbUser.username,
    name: dbUser.name,
    role: dbUser.role === Role.ADMIN ? "ADMIN" : "KASIR",
    status: dbUser.status,
    email: primaryEmail || undefined,
    imageUrl: clerkUser.imageUrl || undefined,
  };
}

export async function requireActiveUser(): Promise<
  { user: SyncedUser; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  const user = await getOrSyncCurrentUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 }
      ),
    };
  }
  if (user.status !== "ACTIVE") {
    return {
      errorResponse: NextResponse.json(
        {
          error:
            user.status === "PENDING"
              ? "Akun Anda menunggu persetujuan Pemilik Toko (Kang Syarif)."
              : "Akun Anda sedang dinonaktifkan oleh Pemilik Toko.",
          status: user.status,
        },
        { status: 403 }
      ),
    };
  }
  return { user };
}
