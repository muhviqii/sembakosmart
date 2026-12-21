import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { AccountStatus, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  OWNER_SESSION_COOKIE,
  verifyOwnerSessionToken,
} from "@/lib/owner-session";

export interface SyncedUser {
  id: string;
  username: string;
  name: string;
  role: "ADMIN" | "KASIR";
  status: "ACTIVE" | "PENDING" | "SUSPENDED";
  authSource: "local" | "clerk";
  email?: string;
  imageUrl?: string;
}

const SOLE_OWNER_EMAIL = "pemilik@sembakosmart.id";
const PREAPPROVED_KASIR_EMAILS = new Set(["kasir@sembakosmart.id"]);

export async function getOrSyncCurrentUser(): Promise<SyncedUser | null> {
  // 1. Check persistent 90-day Owner session cookie first (admin / Mas Syarif)
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(OWNER_SESSION_COOKIE)?.value;
    const session = await verifyOwnerSessionToken(rawToken);
    if (session?.userId) {
      const localUser = await prisma.user.findUnique({
        where: { id: session.userId },
      });
      if (localUser) {
        return {
          id: localUser.id,
          username: localUser.username,
          name: localUser.name,
          role: localUser.role === Role.ADMIN ? "ADMIN" : "KASIR",
          status: localUser.status,
          authSource: "local",
        };
      }
    }
  } catch {
    // continue to Clerk check
  }

  // 2. Fallback to Clerk session (Employees logging in with Gmail / Google OAuth)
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
    "Karyawan SembakoSmart";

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
    const isSoleOwnerEmail =
      normalizedEmail === SOLE_OWNER_EMAIL ||
      baseUsername.toLowerCase() === "syarif";

    const isPreapprovedKasir =
      PREAPPROVED_KASIR_EMAILS.has(normalizedEmail) ||
      baseUsername.toLowerCase() === "kasir";

    // Any new employee signing in with Gmail automatically becomes KASIR with PENDING status
    // until Mas Syarif confirms their Gmail in Pengguna & Akses!
    const assignedRole = isSoleOwnerEmail ? Role.ADMIN : Role.KASIR;
    const assignedStatus =
      isSoleOwnerEmail || isPreapprovedKasir
        ? AccountStatus.ACTIVE
        : AccountStatus.PENDING;

    const randomHash = await bcrypt.hash(`clerk_${clerkUser.id}_${Date.now()}`, 10);
    dbUser = await prisma.user.create({
      data: {
        username: normalizedEmail || baseUsername,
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
    authSource: "clerk",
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
              ? "Akun Gmail Anda menunggu konfirmasi dari Mas Syarif (Pemilik Toko)."
              : "Akun Anda sedang dinonaktifkan oleh Pemilik Toko.",
          status: user.status,
        },
        { status: 403 }
      ),
    };
  }
  return { user };
}
