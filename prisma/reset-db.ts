import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Memulai pembersihan data dummy...");

  // Hapus riwayat transaksi pengujian
  await prisma.saleItem.deleteMany({});
  await prisma.sale.deleteMany({});
  await prisma.purchaseItem.deleteMany({});
  await prisma.purchase.deleteMany({});
  await prisma.stockMovement.deleteMany({});

  // Hapus produk & kategori dummy
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});

  console.log("Seluruh data dummy berhasil dibersihkan.");
}

main()
  .catch((e) => {
    console.error("Gagal membersihkan data:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });