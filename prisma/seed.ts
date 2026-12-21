import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Menyiapkan data master awal Toko Sembako Berkah Jaya (0 transaksi / siap pakai)...");

  // 1. Profil Toko
  const store = await prisma.storeProfile.findFirst();
  if (!store) {
    await prisma.storeProfile.create({
      data: {
        name: "Toko Sembako Berkah Jaya",
        address: "Jl. Setu - Serang Cibarusah, Cikarang Selatan",
        phone: "087875400070",
        receiptNote: "Terima kasih telah berbelanja di Toko Sembako Berkah Jaya!",
      },
    });
  }

  // 2. Akun Awal (Pemilik Mas Syarif: admin/admin & Kasir)
  const ownerAdminHash = await bcrypt.hash("admin", 10);
  const adminPasswordHash = await bcrypt.hash("admin123", 10);
  const kasirPasswordHash = await bcrypt.hash("kasir123", 10);

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      passwordHash: ownerAdminHash,
      name: "Mas Syarif (Pemilik Toko)",
      role: Role.ADMIN,
    },
  });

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
    where: { username: "kasir" },
    update: {},
    create: {
      username: "kasir",
      passwordHash: kasirPasswordHash,
      name: "Kasir Berkah Jaya",
      role: Role.KASIR,
    },
  });

  // 3. Kategori Sembako
  const categoryNames = [
    "Beras",
    "Gula",
    "Minyak",
    "Tepung",
    "Telur & Protein",
    "Minuman",
    "Bumbu",
    "Makanan & Kerupuk",
    "Gas & Kebutuhan Rumah",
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

  // 4. Supplier Utama (sesuai data mentah struk BANDAR TELUR)
  const supplier = await prisma.supplier.findFirst({
    where: { name: "BANDAR TELUR" },
  });
  if (!supplier) {
    await prisma.supplier.create({
      data: {
        name: "BANDAR TELUR",
        phone: "087875400070",
        address: "Jl. Setu - Serang Cibarusah, Cikarang Barat",
      },
    });
  }

  // 5. Master 15 Produk dari Data Mentah Struk BANDAR TELUR
  // Catatan: stok awal = 0 & transaksi = 0 (belum ada omzet/penghasilan, siap diisi stok masuk oleh pemilik toko)
  const rawCatalogProducts = [
    { name: "Gula Merah /bal 10 kg", sku: "GUL-001", buyPrice: 160000, sellPrice: 175000, minStock: 3, category: "Gula" },
    { name: "Gula putih GMP 50kg", sku: "GUL-002", buyPrice: 890000, sellPrice: 925000, minStock: 2, category: "Gula" },
    { name: "Kerupuk Sari Udang/ball", sku: "MKN-001", buyPrice: 77000, sellPrice: 85000, minStock: 3, category: "Makanan & Kerupuk" },
    { name: "Lencana Merah 25kg", sku: "TPG-001", buyPrice: 209000, sellPrice: 225000, minStock: 3, category: "Tepung" },
    { name: "Minyak 1 liter", sku: "MYK-001", buyPrice: 213000, sellPrice: 228000, minStock: 5, category: "Minyak" },
    { name: "Minyak curah", sku: "MYK-002", buyPrice: 307000, sellPrice: 325000, minStock: 3, category: "Minyak" },
    { name: "Sagu gunung 25 kg", sku: "TPG-002", buyPrice: 355000, sellPrice: 375000, minStock: 2, category: "Tepung" },
    { name: "Segitiga Biru 25kg", sku: "TPG-003", buyPrice: 228000, sellPrice: 245000, minStock: 3, category: "Tepung" },
    { name: "Telur 15_Kg", sku: "TLR-001", buyPrice: 375000, sellPrice: 405000, minStock: 5, category: "Telur & Protein" },
    { name: "Tepung Beras/dus", sku: "TPG-004", buyPrice: 180000, sellPrice: 195000, minStock: 3, category: "Tepung" },
    { name: "Vit 1500 ml", sku: "MNM-001", buyPrice: 40000, sellPrice: 46000, minStock: 5, category: "Minuman" },
    { name: "Air isi ulang", sku: "MNM-002", buyPrice: 5000, sellPrice: 7000, minStock: 10, category: "Minuman" },
    { name: "Gas LPG 3kg", sku: "GAS-001", buyPrice: 22000, sellPrice: 25000, minStock: 10, category: "Gas & Kebutuhan Rumah" },
    { name: "Cuka Sendok/dus", sku: "BMB-001", buyPrice: 73000, sellPrice: 82000, minStock: 3, category: "Bumbu" },
    { name: "Pucuk Harum 330ml", sku: "MNM-003", buyPrice: 60000, sellPrice: 68000, minStock: 5, category: "Minuman" },
  ];

  for (const prod of rawCatalogProducts) {
    await prisma.product.upsert({
      where: { sku: prod.sku },
      update: {},
      create: {
        name: prod.name,
        sku: prod.sku,
        buyPrice: prod.buyPrice,
        sellPrice: prod.sellPrice,
        stock: 0,
        minStock: prod.minStock,
        categoryId: categoryMap[prod.category],
      },
    });
  }

  console.log("Selesai! 15 master produk (stok 0), 9 kategori, supplier BANDAR TELUR, dan akun Pemilik/Kasir siap digunakan (0 omzet).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
