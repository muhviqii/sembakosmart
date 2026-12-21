import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, barcode, sku, buyPrice, sellPrice, stock, minStock, categoryId } = body;

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        name: String(name),
        barcode: barcode ? String(barcode) : null,
        sku: sku ? String(sku) : null,
        buyPrice: Number(buyPrice),
        sellPrice: Number(sellPrice),
        stock: Number(stock),
        minStock: Number(minStock),
        categoryId,
      },
      include: { category: true },
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "SKU atau Barcode sudah digunakan produk lain" },
        { status: 409 }
      );
    }
    console.error("PUT Product Error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui produk" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Produk berhasil dihapus" });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return NextResponse.json(
        { error: "Produk memiliki riwayat transaksi sehingga tidak dapat dihapus permanen" },
        { status: 409 }
      );
    }
    console.error("DELETE Product Error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus produk" },
      { status: 500 }
    );
  }
}
