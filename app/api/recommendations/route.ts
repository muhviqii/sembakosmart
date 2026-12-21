import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  if (!productId) {
    return NextResponse.json({ recommendations: [] });
  }

  try {
    // Cari semua transaksi penjualan (Sale) yang mengandung productId ini
    const matchingSaleItems = await prisma.saleItem.findMany({
      where: { productId },
      select: { saleId: true },
    });

    if (matchingSaleItems.length === 0) {
      return NextResponse.json({ recommendations: [] });
    }

    const saleIds = Array.from(new Set(matchingSaleItems.map((item) => item.saleId)));

    // Cari produk lain yang sering dibeli bersamaan dalam transaksi yang sama
    const coPurchasedItems = await prisma.saleItem.findMany({
      where: {
        saleId: { in: saleIds },
        productId: { not: productId },
      },
      select: { productId: true },
    });

    const frequencyMap = new Map<string, number>();
    for (const item of coPurchasedItems) {
      frequencyMap.set(item.productId, (frequencyMap.get(item.productId) || 0) + 1);
    }

    const sortedProductIds = Array.from(frequencyMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id]) => id);

    if (sortedProductIds.length === 0) {
      return NextResponse.json({ recommendations: [] });
    }

    const products = await prisma.product.findMany({
      where: { id: { in: sortedProductIds } },
      select: {
        id: true,
        name: true,
        barcode: true,
        sellPrice: true,
        stock: true,
      },
    });

    // Pertahankan urutan berdasarkan frekuensi tertinggi
    const recommendations = sortedProductIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    return NextResponse.json(
      { error: "Gagal memuat rekomendasi" },
      { status: 500 }
    );
  }
}
