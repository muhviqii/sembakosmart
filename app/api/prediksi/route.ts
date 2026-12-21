import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: { category: true },
      orderBy: { stock: "asc" },
    });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await Promise.all(
      products.map(async (product) => {
        const salesData = await prisma.stockMovement.aggregate({
          where: {
            productId: product.id,
            type: "OUT",
            createdAt: { gte: thirtyDaysAgo },
          },
          _sum: { quantity: true },
        });

        const totalSold30Days = salesData._sum.quantity || 0;
        const avgDailySales = Number((totalSold30Days / 30).toFixed(1));
        const prediksi7Hari = Math.ceil(avgDailySales * 7);
        const safetyStock = Math.max(product.minStock, Math.ceil(avgDailySales * 3));

        const currentStock = Number(product.stock);
        const targetStock = Math.max(product.minStock * 2, prediksi7Hari + safetyStock);
        const saranRestock = Math.max(0, targetStock - currentStock);

        let statusUrgensi: "KRITIS" | "PERLU RESTOCK" | "AMAN" = "AMAN";
        if (currentStock === 0 || currentStock <= Math.max(1, Math.floor(product.minStock * 0.5))) {
          statusUrgensi = "KRITIS";
        } else if (currentStock <= product.minStock || currentStock < prediksi7Hari + safetyStock) {
          statusUrgensi = "PERLU RESTOCK";
        }

        return {
          id: product.id,
          nama: product.name,
          kategori: product.category?.name || "Umum",
          stokSaatIni: currentStock,
          minStock: product.minStock,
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
