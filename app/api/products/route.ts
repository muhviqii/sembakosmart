import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireActiveUser } from "@/lib/auth-sync";

// GET: Mengambil daftar produk
export async function GET() {
  try {
    const auth = await requireActiveUser();
    if (auth.errorResponse) return auth.errorResponse;

    const products = await prisma.product.findMany({
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return NextResponse.json(products);
  } catch (err) {
    console.error("Error GET products:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data produk" },
      { status: 500 }
    );
  }
}

// POST: Menyimpan produk baru
export async function POST(request: Request) {
  try {
    const auth = await requireActiveUser();
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json();
    const { name, barcode, sku, buyPrice, sellPrice, stock, minStock, categoryId } = body;

    // Validasi kelengkapan data utama
    if (!name || !categoryId || buyPrice === undefined || sellPrice === undefined) {
      return NextResponse.json(
        { error: "Data utama produk wajib diisi" },
        { status: 400 }
      );
    }

    // Penyusunan objek data produk yang fleksibel & type-safe
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const productData: any = {
      name: String(name),
      buyPrice: Number(buyPrice),
      sellPrice: Number(sellPrice),
      stock: Number(stock) || 0,
      minStock: Number(minStock) || 5,
      categoryId: categoryId,
    };

    if (barcode) productData.barcode = String(barcode);
    if (sku) productData.sku = String(sku);

    const newProduct = await prisma.product.create({
      data: productData,
    });

    return NextResponse.json(newProduct, { status: 201 });
  } catch (err) {
    console.error("Error POST product:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan data produk ke database" },
      { status: 500 }
    );
  }
}