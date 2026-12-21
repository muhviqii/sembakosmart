import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireActiveUser } from "@/lib/auth-sync";

export async function GET() {
  try {
    const auth = await requireActiveUser();
    if (auth.errorResponse) return auth.errorResponse;

    const [products, movements] = await Promise.all([
      prisma.product.findMany({
        include: { category: true },
        orderBy: { name: "asc" },
      }),
      prisma.stockMovement.findMany({
        include: {
          product: { select: { name: true } },
          user: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

    return NextResponse.json({ products, movements });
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
    const auth = await requireActiveUser();
    if (auth.errorResponse) return auth.errorResponse;
    const currentUser = auth.user;

    const body = await request.json();
    const { productId, newStock, minStock, reason, type } = body;

    if (!productId || typeof newStock !== "number" || newStock < 0) {
      return NextResponse.json(
        { error: "ID produk dan jumlah stok baru yang valid wajib diisi" },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    const diff = newStock - existing.stock;
    const movementType =
      type || (diff > 0 ? "IN" : diff < 0 ? "OUT" : "ADJUSTMENT");

    const updatedProduct = await prisma.$transaction(async (tx) => {
      const product = await tx.product.update({
        where: { id: productId },
        data: {
          stock: newStock,
          ...(typeof minStock === "number" ? { minStock } : {}),
        },
        include: { category: true },
      });

      if (diff !== 0 || reason) {
        await tx.stockMovement.create({
          data: {
            productId,
            type: String(movementType),
            quantity: Math.abs(diff),
            userId: currentUser?.id,
            reason:
              reason ||
              (diff > 0
                ? "Penambahan stok manual"
                : diff < 0
                ? "Pengurangan stok manual"
                : "Stok opname"),
          },
        });
      }

      return product;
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
