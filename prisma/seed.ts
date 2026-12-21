import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Mengisi data awal Toko Sembako Berkah Jaya...");

  // 1. Profil Toko
  const store = await prisma.storeProfile.findFirst();
  if (!store) {
    await prisma.storeProfile.create({
      data: {
        name: "Toko Sembako Berkah Jaya",
        address: "Cikarang Selatan, Setu",
        phone: "087875400070",
        receiptNote: "Terima kasih telah berbelanja di Toko Berkah Jaya!",
      },
    });
  }

  // 2. Akun User (Pemilik & Kasir)
  const adminPasswordHash = await bcrypt.hash("admin123", 10);
  const kasirPasswordHash = await bcrypt.hash("kasir123", 10);

  await prisma.user.upsert({
    where: { username: "syarif" },
    update: {},
    create: {
      username: "syarif",
      passwordHash: adminPasswordHash,
      name: "Syarif (Pemilik Toko)",
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      passwordHash: adminPasswordHash,
      name: "Admin Sembako",
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { username: "kasir" },
    update: {},
    create: {
      username: "kasir",
      passwordHash: kasirPasswordHash,
      name: "Kasir Berkah Jaya",
      role: Role.KASIR,
    },
  });

  // 3. Kategori Produk (sesuai Mockup Figma & Kebutuhan Toko)
  const categoryNames = [
    "Beras",
    "Minyak",
    "Gula",
    "Protein",
    "Tepung",
    "Makanan",
    "Minuman",
    "Bumbu",
  ];

  const categoryMap: Record<string, string> = {};
  for (const name of categoryNames) {
    const cat = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    categoryMap[name] = cat.id;
  }

  // 4. Produk Demo Awal (sesuai Mockup Figma Toko Berkah Jaya)
  const sampleProducts = [
    {
      name: "Beras Ramos Premium",
      sku: "BRS-001",
      barcode: "899000100001",
      buyPrice: 13500,
      sellPrice: 15000,
      stock: 48,
      minStock: 10,
      category: "Beras",
    },
    {
      name: "Minyak Goreng Kita 1L",
      sku: "MYK-012",
      barcode: "899000100012",
      buyPrice: 15500,
      sellPrice: 17500,
      stock: 8,
      minStock: 10,
      category: "Minyak",
    },
    {
      name: "Gula Pasir Gulaku",
      sku: "GUL-008",
      barcode: "899000100008",
      buyPrice: 16000,
      sellPrice: 18000,
      stock: 5,
      minStock: 10,
      category: "Gula",
    },
    {
      name: "Telur Ayam Negeri",
      sku: "TLR-003",
      barcode: "899000100003",
      buyPrice: 26000,
      sellPrice: 29000,
      stock: 32,
      minStock: 10,
      category: "Protein",
    },
    {
      name: "Tepung Terigu Segitiga",
      sku: "TPG-022",
      barcode: "899000100022",
      buyPrice: 11500,
      sellPrice: 13500,
      stock: 2,
      minStock: 8,
      category: "Tepung",
    },
    {
      name: "Mi Instan Goreng",
      sku: "MIE-041",
      barcode: "899000100041",
      buyPrice: 2900,
      sellPrice: 3500,
      stock: 86,
      minStock: 20,
      category: "Makanan",
    },
  ];

  for (const prod of sampleProducts) {
    await prisma.product.upsert({
      where: { sku: prod.sku },
      update: {},
      create: {
        name: prod.name,
        sku: prod.sku,
        barcode: prod.barcode,
        buyPrice: prod.buyPrice,
        sellPrice: prod.sellPrice,
        stock: prod.stock,
        minStock: prod.minStock,
        categoryId: categoryMap[prod.category],
      },
    });
  }

  // 5. Supplier Default
  const supplier = await prisma.supplier.findFirst({
    where: { name: "Agen Sembako Cikarang" },
  });
  if (!supplier) {
    await prisma.supplier.create({
      data: {
        name: "Agen Sembako Cikarang",
        phone: "081111111111",
        address: "Cikarang Selatan, Bekasi",
      },
    });
  }

  console.log("Data awal Toko Sembako Berkah Jaya berhasil dimasukkan.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
