import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireActiveUser } from "@/lib/auth-sync";

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export async function GET(request: Request) {
  try {
    const auth = await requireActiveUser();
    if (auth.errorResponse) return auth.errorResponse;

    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "today";

    const now = new Date();
    const startOfPeriod = new Date(now);
    if (period === "30d") {
      startOfPeriod.setDate(now.getDate() - 30);
    } else if (period === "7d") {
      startOfPeriod.setDate(now.getDate() - 7);
    } else {
      startOfPeriod.setHours(0, 0, 0, 0);
    }

    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [products, categoryCount, periodSales, weekSales] = await Promise.all([
      prisma.product.findMany({
        include: { category: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.category.count(),
      prisma.sale.findMany({
        where: { createdAt: { gte: startOfPeriod } },
        include: {
          items: {
            include: {
              product: { include: { category: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.sale.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { totalAmount: true, createdAt: true },
      }),
    ]);

    const totalSales = periodSales.reduce((acc, s) => acc + s.totalAmount, 0);
    const transactionCount = periodSales.length;

    const lowStockProducts = products
      .filter((p) => p.stock <= p.minStock)
      .sort((a, b) => a.stock - b.stock);

    const criticalStockCount = products.filter(
      (p) => p.stock <= Math.max(2, Math.floor(p.minStock * 0.5))
    ).length;

    // Tren penjualan 7 hari terakhir
    const trendMap = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      trendMap.set(key, 0);
    }
    for (const sale of weekSales) {
      const key = sale.createdAt.toISOString().slice(0, 10);
      if (trendMap.has(key)) {
        trendMap.set(key, (trendMap.get(key) || 0) + sale.totalAmount);
      }
    }

    const salesTrend = Array.from(trendMap.entries()).map(([dateStr, amount]) => {
      const d = new Date(`${dateStr}T00:00:00`);
      return {
        date: dateStr,
        day: DAY_NAMES[d.getDay()],
        amount,
      };
    });

    // Produk terlaris pada periode aktif
    const productStats = new Map<
      string,
      {
        id: string;
        name: string;
        category: string;
        soldQty: number;
        revenue: number;
        stock: number;
        minStock: number;
      }
    >();

    for (const sale of periodSales) {
      for (const item of sale.items) {
        const existing = productStats.get(item.productId);
        if (existing) {
          existing.soldQty += item.quantity;
          existing.revenue += item.subtotal;
        } else {
          productStats.set(item.productId, {
            id: item.productId,
            name: item.product.name,
            category: item.product.category?.name || "Umum",
            soldQty: item.quantity,
            revenue: item.subtotal,
            stock: item.product.stock,
            minStock: item.product.minStock,
          });
        }
      }
    }

    const topProducts = Array.from(productStats.values())
      .sort((a, b) => b.soldQty - a.soldQty)
      .slice(0, 5);

    return NextResponse.json({
      totalSales,
      transactionCount,
      criticalStockCount,
      lowStockCount: lowStockProducts.length,
      totalProducts: products.length,
      categoryCount,
      lowStockProducts,
      salesTrend,
      topProducts,
      products,
    });
  } catch (error) {
    console.error("Dashboard API Error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data dari database" },
      { status: 500 }
    );
  }
}
