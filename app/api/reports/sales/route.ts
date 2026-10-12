import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  // Ambil parameter tanggal di luar try/catch
  const { searchParams } = new URL(request.url);
  const startDateParam = searchParams.get("startDate");
  const endDateParam = searchParams.get("endDate");

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const whereClause: any = {};

    if (startDateParam || endDateParam) {
      whereClause.createdAt = {};
      if (startDateParam) {
        whereClause.createdAt.gte = new Date(startDateParam);
      }
      if (endDateParam) {
        whereClause.createdAt.lte = new Date(endDateParam);
      }
    }

    const sales = await prisma.sale.findMany({
      where: whereClause,
      include: {
        cashier: {
          select: {
            name: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(sales);
  } catch (error) {
    console.error("Laporan Penjualan Error:", error);
    return NextResponse.json(
      { error: "Gagal memuat laporan penjualan" },
      { status: 500 }
    );
  }
}