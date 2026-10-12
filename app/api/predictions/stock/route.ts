import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const products = await prisma.product.findMany({
      include: {
        category: true,
        saleItems: {
          where: {
            sale: {
              createdAt: {
                gte: thirtyDaysAgo,
              },
            },
          },
        },
      },
    });

    const predictions = products.map((product) => {
      const items = product.saleItems || [];
      const totalSold = items.reduce(
        (sum, item) => sum + item.quantity,
        0
      );

      return {
        ...product,
        totalSold,
        predictedStockNeed: Math.max(0, totalSold - product.stock),
      };
    });

    return NextResponse.json(predictions);
  } catch (error) {
    console.error("Prediction Error:", error);
    return NextResponse.json(
      { error: "Gagal memuat prediksi stok" },
      { status: 500 }
    );
  }
}