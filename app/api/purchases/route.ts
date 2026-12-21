import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getOrSyncCurrentUser } from "@/lib/auth-sync";

export async function GET() {
  try {
    const purchases = await prisma.purchase.findMany({
      include: {
        supplier: true,
        createdBy: { select: { name: true } },
        items: {
          include: {
            product: { select: { name: true, sku: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    return NextResponse.json({ purchases });
  } catch (err) {
    console.error("Error GET purchases:", err);
    return NextResponse.json(
      { error: "Gagal memuat riwayat pembelian" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { supplierName, items, totalAmount } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Daftar barang restock tidak boleh kosong" },
        { status: 400 }
      );
    }

    // 1. Cari atau buat supplier
    let supplier = await prisma.supplier.findFirst({
      where: { name: supplierName || "Supplier Umum" },
    });

    if (!supplier) {
      supplier = await prisma.supplier.create({
        data: { name: supplierName || "Supplier Umum" },
      });
    }

    // 2. Ambil user yang sedang login (atau fallback user pertama jika belum ada)
    const loggedInUser = await getOrSyncCurrentUser();
    let actorId = loggedInUser?.id;
    if (!actorId) {
      let defaultUser = await prisma.user.findFirst();
      if (!defaultUser) {
        const hashedPassword = await bcrypt.hash("admin123", 10);
        defaultUser = await prisma.user.create({
          data: {
            username: "syarif",
            passwordHash: hashedPassword,
            name: "Syarif (Pemilik Toko)",
            role: Role.ADMIN,
          },
        });
      }
      actorId = defaultUser.id;
    }

    // 3. Transaksi Restock & Update Stok
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const purchase = await prisma.$transaction(async (tx: any) => {
      // 3a. Buat header transaksi Purchase
      const createdPurchase = await tx.purchase.create({
        data: {
          supplierId: supplier.id,
          createdById: actorId,
          totalAmount: Number(totalAmount),
        },
      });

      // 3b. Simpan rincian barang, update stok, dan catat mutasi
      for (const item of items) {
        const currentProduct = await tx.product.findUnique({
          where: { id: item.productId },
        });

        const currentStock = currentProduct ? Number(currentProduct.stock) : 0;
        const addedQty = Number(item.quantity);
        const newStock = currentStock + addedQty;

        // Simpan item pembelian
        await tx.purchaseItem.create({
          data: {
            purchaseId: createdPurchase.id,
            productId: item.productId,
            quantity: addedQty,
            cost: Number(item.buyPrice),
            subtotal: Number(item.subtotal),
          },
        });

        // Perbarui stok & harga beli produk
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: newStock,
            buyPrice: Number(item.buyPrice),
          },
        });

        // Catat mutasi stok
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: "IN",
            quantity: addedQty,
            reason: `Restock dari ${supplierName || "Supplier Umum"}`,
            userId: actorId,
          },
        });
      }

      return createdPurchase;
    });

    return NextResponse.json(purchase, { status: 201 });
  } catch (err: unknown) {
    console.error("Error POST purchases:", err);
    const errorMessage =
      err instanceof Error ? err.message : "Gagal memproses restock barang";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}