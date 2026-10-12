import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
      },
    });

    // Batas waktu analisis histori penjualan (30 hari terakhir)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await Promise.all(
      products.map(async (product) => {
        // Ambil total penjualan 30 hari terakhir dari StockMovement (tipe OUT)
        const salesData = await prisma.stockMovement.aggregate({
          where: {
            productId: product.id,
            type: "OUT",
            createdAt: { gte: thirtyDaysAgo },
          },
          _sum: {
            quantity: true,
          },
        });

        const totalSold30Days = salesData._sum.quantity || 0;
        
        // Rata-rata penjualan per hari (30 hari)
        const avgDailySales = Number((totalSold30Days / 30).toFixed(1));
        
        // Prediksi kebutuhan 7 hari ke depan
        const prediksi7Hari = Math.ceil(avgDailySales * 7);

        // Safety Stock (cadangan aman 3 hari penjualan)
        const safetyStock = Math.ceil(avgDailySales * 3);

        // Saran Restock = (Prediksi 7 Hari + Safety Stock) - Stok Saat Ini
        const currentStock = Number(product.stock);
        const rawSaran = (prediksi7Hari + safetyStock) - currentStock;
        const saranRestock = rawSaran > 0 ? rawSaran : 0;

        // Penentuan Status Urgensi
        let statusUrgensi = "AMAN";
        if (currentStock <= safetyStock) {
          statusUrgensi = "KRITIS";
        } else if (currentStock < prediksi7Hari + safetyStock) {
          statusUrgensi = "PERLU RESTOCK";
        }

        return {
          id: product.id,
          nama: product.name,
          kategori: product.category?.name || "Umum",
          stokSaatIni: currentStock,
          rataRataHari: avgDailySales,
          prediksi7Hari,
          saranRestock,
          statusUrgensi,
        };
      })
    );

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("Error GET prediksi:", err);
    return NextResponse.json(
      { error: "Gagal menghitung prediksi stok" },
      { status: 500 }
    );
  }
}