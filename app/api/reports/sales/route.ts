import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireActiveUser } from "@/lib/auth-sync";

export async function GET(request: Request) {
  const auth = await requireActiveUser();
  if (auth.errorResponse) return auth.errorResponse;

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
        const start = new Date(startDateParam);
        if (Number.isNaN(start.getTime())) {
          return NextResponse.json(
            { error: "Format startDate tidak valid" },
            { status: 400 }
          );
        }
        whereClause.createdAt.gte = start;
      }
      if (endDateParam) {
        const end = new Date(endDateParam);
        if (Number.isNaN(end.getTime())) {
          return NextResponse.json(
            { error: "Format endDate tidak valid" },
            { status: 400 }
          );
        }
        // Jika format tanggal saja (YYYY-MM-DD), sertakan seluruh hari hingga 23:59:59.999
        if (/^\d{4}-\d{2}-\d{2}$/.test(endDateParam)) {
          end.setUTCHours(23, 59, 59, 999);
        }
        whereClause.createdAt.lte = end;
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