import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = prisma as any;

    const products = await db.product.findMany({
      include: {
        category: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Gagal memuat stok produk:", error);
    return NextResponse.json(
      { error: "Gagal memuat data stok" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { productId, newStock, minStock } = body;

    if (!productId || typeof newStock !== "number") {
      return NextResponse.json(
        { error: "ID produk dan jumlah stok baru wajib diisi" },
        { status: 400 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = {
      stock: newStock,
    };

    if (typeof minStock === "number") {
      updateData.minStock = minStock;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = prisma as any;

    const updatedProduct = await db.product.update({
      where: { id: productId },
      data: updateData,
      include: {
        category: true,
      },
    });

    return NextResponse.json({ product: updatedProduct });
  } catch (error) {
    console.error("Gagal memperbarui stok:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui stok produk" },
      { status: 500 }
    );
  }
}