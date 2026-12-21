import { currentUser } from "@clerk/nextjs/server";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export interface SyncedUser {
  id: string;
  username: string;
  name: string;
  role: "ADMIN" | "KASIR";
  email?: string;
  imageUrl?: string;
}

const OWNER_EMAILS = new Set([
  "pemilik@sembakosmart.id",
  "bayusamudrab08@gmail.com",
]);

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

  const metaRole =
    (clerkUser.publicMetadata?.role as string | undefined)?.toUpperCase();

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
    const isOwner =
      metaRole === "ADMIN" ||
      OWNER_EMAILS.has(normalizedEmail) ||
      baseUsername.toLowerCase() === "syarif";

    const randomHash = await bcrypt.hash(`clerk_${clerkUser.id}_${Date.now()}`, 10);
    dbUser = await prisma.user.create({
      data: {
        username: baseUsername,
        name: fullName,
        passwordHash: randomHash,
        role: isOwner ? Role.ADMIN : Role.KASIR,
      },
    });
  } else if (metaRole === "ADMIN" && dbUser.role !== Role.ADMIN) {
    dbUser = await prisma.user.update({
      where: { id: dbUser.id },
      data: { role: Role.ADMIN },
    });
  }

  return {
    id: dbUser.id,
    username: dbUser.username,
    name: dbUser.name,
    role: dbUser.role === Role.ADMIN ? "ADMIN" : "KASIR",
    email: primaryEmail || undefined,
    imageUrl: clerkUser.imageUrl || undefined,
  };
}
