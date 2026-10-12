import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Mengisi data awal bisnis...");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = prisma as any;

  // 1. Profil Toko
  const store = await db.storeProfile.findFirst();
  if (!store) {
    await db.storeProfile.create({
      data: {
        name: "Toko Sembako Smart",
        address: "Jl. Raya Sembako No. 123",
        phone: "081234567890",
        receiptNote: "Terima kasih telah berbelanja!",
      },
    });
  }

  // 2. Akun User (Admin & Kasir)
  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      passwordHash: "admin123",
      name: "Admin Sembako",
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { username: "kasir" },
    update: {},
    create: {
      username: "kasir",
      passwordHash: "kasir123",
      name: "Kasir Sembako",
      role: "KASIR",
    },
  });

  // 3. Kategori Produk
  const categories = [
    "Beras & Tepung",
    "Minyak & Margarin",
    "Gula & Bumbu Dapur",
    "Telur & Susu",
    "Mie & Makanan Instan",
    "Minuman Kemasan",
    "Sabun & Mandi",
    "Pembersih Rumah",
    "Minyak Goreng & Bumbu Masak",
    "Snack & Camilan",
  ];

  for (const categoryName of categories) {
    await prisma.category.upsert({
      where: { name: categoryName },
      update: {},
      create: { name: categoryName },
    });
  }

  // 4. Supplier Default
  const supplier = await prisma.supplier.findFirst({
    where: { name: "Supplier Umum" },
  });
  if (!supplier) {
    await prisma.supplier.create({
      data: {
        name: "Supplier Umum",
        phone: "081111111111",
        address: "Pusat Grosir Sembako",
      },
    });
  }

  console.log("Data awal bisnis berhasil dimasukkan.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });