import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface CartItemInput {
  id?: string;
  productId?: string;
  quantity: number;
  price?: number;
  sellPrice?: number;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, totalAmount, paidAmount, changeAmount, paymentMethod } = body;

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "Keranjang belanja tidak boleh kosong" },
        { status: 400 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = prisma as any;

    const result = await db.$transaction(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      async (tx: any) => {
        // 1. Simpan Transaksi Utama beserta Item
        const newTransaction = await tx.transaction.create({
          data: {
            totalAmount: Number(totalAmount),
            paidAmount: Number(paidAmount),
            changeAmount: Number(changeAmount),
            paymentMethod: paymentMethod || "CASH",
            items: {
              create: items.map((item: CartItemInput) => ({
                productId: item.id || item.productId || "",
                quantity: Number(item.quantity),
                price: Number(item.price || item.sellPrice || 0),
                subtotal: Number((item.price || item.sellPrice || 0) * item.quantity),
              })),
            },
          },
        });

        // 2. Pemotongan Stok Produk
        for (const item of items) {
          const productId = item.id || item.productId || "";
          await tx.product.update({
            where: { id: productId },
            data: {
              stock: {
                decrement: Number(item.quantity),
              },
            },
          });
        }

        return newTransaction;
      }
    );

    return NextResponse.json({ success: true, transaction: result });
  } catch (error) {
    console.error("Gagal memproses transaksi:", error);
    return NextResponse.json(
      { error: "Gagal memproses transaksi di database" },
      { status: 500 }
    );
  }
}