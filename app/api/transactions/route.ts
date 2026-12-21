import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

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
  return `TRX-${datePart}-${Date.now().toString().slice(-4)}${randomPart}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, totalAmount, paidAmount, changeAmount, paymentMethod, cashierId } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Keranjang belanja tidak boleh kosong" },
        { status: 400 }
      );
    }

    // Pastikan ada user kasir yang valid untuk relasi Sale.cashierId
    let resolvedCashierId: string | undefined = cashierId;
    if (resolvedCashierId) {
      const existingCashier = await prisma.user.findUnique({
        where: { id: resolvedCashierId },
        select: { id: true },
      });
      if (!existingCashier) {
        resolvedCashierId = undefined;
      }
    }

    if (!resolvedCashierId) {
      let defaultUser = await prisma.user.findFirst({ select: { id: true } });
      if (!defaultUser) {
        const hashedPassword = await bcrypt.hash("admin123", 10);
        defaultUser = await prisma.user.create({
          data: {
            username: "admin",
            passwordHash: hashedPassword,
            name: "Admin Sembako",
            role: Role.ADMIN,
          },
          select: { id: true },
        });
      }
      resolvedCashierId = defaultUser.id;
    }

    const invoiceNumber = generateInvoiceNumber();

    const result = await prisma.$transaction(async (tx) => {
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
          items: true,
        },
      });

      // 2. Pemotongan Stok Produk & Pencatatan Mutasi Stok (OUT)
      for (const item of items as CartItemInput[]) {
        const productId = item.productId || item.id || "";
        const qty = Number(item.quantity);

        await tx.product.update({
          where: { id: productId },
          data: {
            stock: {
              decrement: qty,
            },
          },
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
    console.error("Gagal memproses transaksi:", error);
    return NextResponse.json(
      { error: "Gagal memproses transaksi di database" },
      { status: 500 }
    );
  }
}
