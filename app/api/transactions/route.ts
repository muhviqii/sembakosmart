import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireActiveUser } from "@/lib/auth-sync";

interface CartItemInput {
  id?: string;
  productId?: string;
  quantity: number;
  price?: number;
  sellPrice?: number;
}

function generateInvoiceNumber(): string {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `TRX-${datePart}-${randomPart}`;
}

export async function POST(request: Request) {
  try {
    const auth = await requireActiveUser();
    if (auth.errorResponse) return auth.errorResponse;
    const loggedInUser = auth.user;

    const body = await request.json();
    const { items, totalAmount, paidAmount, changeAmount, paymentMethod, cashierId } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Keranjang belanja tidak boleh kosong" },
        { status: 400 }
      );
    }

    // Pastikan ada user kasir yang valid (prioritaskan pengguna yang sedang login)
    let resolvedCashierId: string | undefined = cashierId || loggedInUser.id;
    if (resolvedCashierId) {
      const existingCashier = await prisma.user.findUnique({
        where: { id: resolvedCashierId },
        select: { id: true },
      });
      if (!existingCashier) {
        resolvedCashierId = loggedInUser?.id;
      }
    }

    if (!resolvedCashierId) {
      let defaultUser = await prisma.user.findFirst({ select: { id: true } });
      if (!defaultUser) {
        const hashedPassword = await bcrypt.hash("admin123", 10);
        defaultUser = await prisma.user.create({
          data: {
            username: "syarif",
            passwordHash: hashedPassword,
            name: "Syarif (Pemilik Toko)",
            role: Role.ADMIN,
          },
          select: { id: true },
        });
      }
      resolvedCashierId = defaultUser.id;
    }

    const invoiceNumber = generateInvoiceNumber();

    const result = await prisma.$transaction(async (tx) => {
      // Validasi stok setiap produk sebelum transaksi diproses
      for (const item of items as CartItemInput[]) {
        const productId = item.productId || item.id || "";
        const qty = Number(item.quantity);
        if (!productId || qty <= 0) {
          throw new Error("Item keranjang tidak valid");
        }
        const product = await tx.product.findUnique({
          where: { id: productId },
          select: { id: true, name: true, stock: true },
        });
        if (!product) {
          throw new Error("Produk tidak ditemukan di database");
        }
        if (product.stock < qty) {
          throw new Error(
            `Stok "${product.name}" tidak mencukupi (tersisa ${product.stock}, diminta ${qty})`
          );
        }
      }

      // 1. Simpan Transaksi Utama (Sale) beserta SaleItem
      const newSale = await tx.sale.create({
        data: {
          invoiceNumber,
          totalAmount: Number(totalAmount),
          paidAmount: Number(paidAmount),
          changeAmount: Number(changeAmount),
          paymentMethod: String(paymentMethod || "CASH").toUpperCase(),
          cashierId: resolvedCashierId,
          items: {
            create: items.map((item: CartItemInput) => {
              const qty = Number(item.quantity);
              const unitPrice = Number(item.price ?? item.sellPrice ?? 0);
              return {
                productId: item.productId || item.id || "",
                quantity: qty,
                price: unitPrice,
                subtotal: unitPrice * qty,
              };
            }),
          },
        },
        include: {
          cashier: { select: { name: true } },
          items: {
            include: { product: { select: { name: true } } },
          },
        },
      });

      // 2. Pemotongan Stok Produk & Pencatatan Mutasi Stok (OUT)
      for (const item of items as CartItemInput[]) {
        const productId = item.productId || item.id || "";
        const qty = Number(item.quantity);

        await tx.product.update({
          where: { id: productId },
          data: { stock: { decrement: qty } },
        });

        await tx.stockMovement.create({
          data: {
            productId,
            type: "OUT",
            quantity: qty,
            reason: `Penjualan ${invoiceNumber}`,
            userId: resolvedCashierId,
          },
        });
      }

      return newSale;
    });

    return NextResponse.json({ success: true, transaction: result }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memproses transaksi di database";
    console.error("Gagal memproses transaksi:", error);
    const isClientError =
      message.includes("Stok") || message.includes("tidak valid") || message.includes("tidak ditemukan");
    return NextResponse.json({ error: message }, { status: isClientError ? 400 : 500 });
  }
}
