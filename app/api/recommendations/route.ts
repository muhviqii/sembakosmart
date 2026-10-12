import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

interface ProductItem {
  id: string;
  name: string;
  barcode?: string | null;
  sellPrice: number;
  stock: number;
}

interface TransactionItemData {
  transactionId: string;
  productId: string;
}

interface CustomPrismaClient {
  product: {
    findMany: () => Promise<ProductItem[]>;
  };
  transactionItem: {
    findMany: (args?: {
      where?: { productId?: string; transactionId?: { in: string[] } };
    }) => Promise<TransactionItemData[]>;
  };
  transaction: {
    findMany: (args?: {
      include?: { items?: boolean; transactionItems?: boolean };
    }) => Promise<
      Array<{
        id: string;
        items?: TransactionItemData[];
        transactionItems?: TransactionItemData[];
      }>
    >;
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  if (!productId) {
    return NextResponse.json({ recommendations: [] });
  }

  try {
    const db = prisma as unknown as CustomPrismaClient;

    const allProducts = await db.product.findMany();

    let allItems: TransactionItemData[] = [];

    try {
      if (db.transactionItem && typeof db.transactionItem.findMany === "function") {
        allItems = await db.transactionItem.findMany();
      }
    } catch {
      allItems = [];
    }

    if (allItems.length === 0 && db.transaction && typeof db.transaction.findMany === "function") {
      try {
        const transactions = await db.transaction.findMany({
          include: { items: true, transactionItems: true },
        });
        for (const trx of transactions) {
          const itemsList = trx.items || trx.transactionItems || [];
          for (const item of itemsList) {
            allItems.push({
              transactionId: trx.id,
              productId: item.productId,
            });
          }
        }
      } catch {
        allItems = [];
      }
    }

    const targetTransactionIds = new Set<string>();
    for (const item of allItems) {
      if (item.productId === productId) {
        targetTransactionIds.add(item.transactionId);
      }
    }

    if (targetTransactionIds.size === 0) {
      return NextResponse.json({ recommendations: [] });
    }

    const frequencyMap = new Map<string, number>();

    for (const item of allItems) {
      if (
        item.productId !== productId &&
        targetTransactionIds.has(item.transactionId)
      ) {
        const count = frequencyMap.get(item.productId) || 0;
        frequencyMap.set(item.productId, count + 1);
      }
    }

    const sortedProductIds = Array.from(frequencyMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id]) => id);

    const recommendations = allProducts.filter((product) =>
      sortedProductIds.includes(product.id)
    );

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    return NextResponse.json(
      { error: "Gagal memuat rekomendasi" },
      { status: 500 }
    );
  }
}