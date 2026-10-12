import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const totalProducts = await prisma.product.count();
    const lowStockCount = await prisma.product.count({
      where: {
        stock: {
          lte: 8,
        },
      },
    });

    return NextResponse.json({
      products,
      totalProducts,
      lowStockCount,
    });
  } catch (error) {
    console.error("Dashboard API Error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data dari database" },
      { status: 500 }
    );
  }
}