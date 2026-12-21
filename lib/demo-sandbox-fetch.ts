"use client";

export type DemoRole = "ADMIN" | "KASIR";

interface DemoCategory {
  id: string;
  name: string;
}

interface DemoProduct {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  categoryId: string;
  category: DemoCategory;
  createdAt: string;
}

interface DemoUser {
  id: string;
  username: string;
  name: string;
  role: DemoRole;
  status: "ACTIVE" | "PENDING" | "SUSPENDED";
  createdAt: string;
}

interface DemoSaleItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  subtotal: number;
  product: { name: string; category: DemoCategory };
}

interface DemoSale {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  paidAmount: number;
  changeAmount: number;
  paymentMethod: string;
  cashierId: string;
  cashier: { name: string };
  items: DemoSaleItem[];
  createdAt: string;
}

interface DemoPurchase {
  id: string;
  supplierId: string;
  supplier: { id: string; name: string };
  totalAmount: number;
  createdBy: { name: string };
  items: Array<{
    id: string;
    productId: string;
    quantity: number;
    cost: number;
    subtotal: number;
    product: { name: string; sku: string };
  }>;
  createdAt: string;
}

interface DemoMovement {
  id: string;
  productId: string;
  product: { name: string };
  type: "IN" | "OUT" | "ADJUSTMENT";
  quantity: number;
  reason: string;
  user: { name: string };
  createdAt: string;
}

interface DemoStoreState {
  activeRole: DemoRole;
  categories: DemoCategory[];
  products: DemoProduct[];
  users: DemoUser[];
  sales: DemoSale[];
  purchases: DemoPurchase[];
  movements: DemoMovement[];
  permissions: {
    enabled: boolean;
    perms: Record<string, boolean>;
  };
}

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function daysAgoIso(days: number, hoursOffset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(Math.max(8, d.getHours() - hoursOffset));
  return d.toISOString();
}

function createInitialState(initialRole: DemoRole = "ADMIN"): DemoStoreState {
  const categories: DemoCategory[] = [
    { id: "c1", name: "Beras" },
    { id: "c2", name: "Gula" },
    { id: "c3", name: "Minyak" },
    { id: "c4", name: "Tepung" },
    { id: "c5", name: "Telur & Protein" },
    { id: "c6", name: "Minuman" },
    { id: "c7", name: "Bumbu" },
    { id: "c8", name: "Makanan & Kerupuk" },
    { id: "c9", name: "Gas & Kebutuhan Rumah" },
  ];

  const catBy = (id: string) => categories.find((c) => c.id === id) || categories[0];

  const products: DemoProduct[] = [
    { id: "p1", name: "Gula Merah /bal 10 kg", sku: "GUL-001", barcode: null, buyPrice: 160000, sellPrice: 175000, stock: 8, minStock: 3, categoryId: "c2", category: catBy("c2"), createdAt: daysAgoIso(20) },
    { id: "p2", name: "Gula putih GMP 50kg", sku: "GUL-002", barcode: null, buyPrice: 890000, sellPrice: 925000, stock: 2, minStock: 3, categoryId: "c2", category: catBy("c2"), createdAt: daysAgoIso(20) },
    { id: "p3", name: "Kerupuk Sari Udang/ball", sku: "MKN-001", barcode: null, buyPrice: 77000, sellPrice: 85000, stock: 6, minStock: 3, categoryId: "c8", category: catBy("c8"), createdAt: daysAgoIso(19) },
    { id: "p4", name: "Lencana Merah 25kg", sku: "TPG-001", barcode: null, buyPrice: 209000, sellPrice: 225000, stock: 5, minStock: 3, categoryId: "c4", category: catBy("c4"), createdAt: daysAgoIso(19) },
    { id: "p5", name: "Minyak 1 liter", sku: "MYK-001", barcode: null, buyPrice: 213000, sellPrice: 228000, stock: 4, minStock: 5, categoryId: "c3", category: catBy("c3"), createdAt: daysAgoIso(18) },
    { id: "p6", name: "Minyak curah", sku: "MYK-002", barcode: null, buyPrice: 307000, sellPrice: 325000, stock: 3, minStock: 3, categoryId: "c3", category: catBy("c3"), createdAt: daysAgoIso(18) },
    { id: "p7", name: "Sagu gunung 25 kg", sku: "TPG-002", barcode: null, buyPrice: 355000, sellPrice: 375000, stock: 4, minStock: 2, categoryId: "c4", category: catBy("c4"), createdAt: daysAgoIso(17) },
    { id: "p8", name: "Segitiga Biru 25kg", sku: "TPG-003", barcode: null, buyPrice: 228000, sellPrice: 245000, stock: 7, minStock: 3, categoryId: "c4", category: catBy("c4"), createdAt: daysAgoIso(17) },
    { id: "p9", name: "Telur 15_Kg", sku: "TLR-001", barcode: null, buyPrice: 375000, sellPrice: 405000, stock: 3, minStock: 5, categoryId: "c5", category: catBy("c5"), createdAt: daysAgoIso(16) },
    { id: "p10", name: "Tepung Beras/dus", sku: "TPG-004", barcode: null, buyPrice: 180000, sellPrice: 195000, stock: 5, minStock: 3, categoryId: "c4", category: catBy("c4"), createdAt: daysAgoIso(16) },
    { id: "p11", name: "Vit 1500 ml", sku: "MNM-001", barcode: null, buyPrice: 40000, sellPrice: 46000, stock: 12, minStock: 5, categoryId: "c6", category: catBy("c6"), createdAt: daysAgoIso(15) },
    { id: "p12", name: "Air isi ulang", sku: "MNM-002", barcode: null, buyPrice: 5000, sellPrice: 7000, stock: 24, minStock: 10, categoryId: "c6", category: catBy("c6"), createdAt: daysAgoIso(15) },
    { id: "p13", name: "Gas LPG 3kg", sku: "GAS-001", barcode: null, buyPrice: 22000, sellPrice: 25000, stock: 9, minStock: 10, categoryId: "c9", category: catBy("c9"), createdAt: daysAgoIso(14) },
    { id: "p14", name: "Cuka Sendok/dus", sku: "BMB-001", barcode: null, buyPrice: 73000, sellPrice: 82000, stock: 5, minStock: 3, categoryId: "c7", category: catBy("c7"), createdAt: daysAgoIso(14) },
    { id: "p15", name: "Pucuk Harum 330ml", sku: "MNM-003", barcode: null, buyPrice: 60000, sellPrice: 68000, stock: 11, minStock: 5, categoryId: "c6", category: catBy("c6"), createdAt: daysAgoIso(13) },
  ];

  const users: DemoUser[] = [
    { id: "u_owner", username: "admin", name: "Pemilik Toko (Demo)", role: "ADMIN", status: "ACTIVE", createdAt: daysAgoIso(30) },
    { id: "u_kasir", username: "kasir@demo.local", name: "Kasir Berkah Jaya (Demo)", role: "KASIR", status: "ACTIVE", createdAt: daysAgoIso(15) },
  ];

  const pBy = (id: string) => products.find((p) => p.id === id) || products[0];

  const sales: DemoSale[] = [
    {
      id: "s1",
      invoiceNumber: "TRX-DEMO-1001",
      totalAmount: 633000,
      paidAmount: 650000,
      changeAmount: 17000,
      paymentMethod: "CASH",
      cashierId: "u_kasir",
      cashier: { name: "Kasir Berkah Jaya (Demo)" },
      createdAt: daysAgoIso(0, 2),
      items: [
        { id: "si1", productId: "p9", quantity: 1, price: 405000, subtotal: 405000, product: { name: pBy("p9").name, category: pBy("p9").category } },
        { id: "si2", productId: "p5", quantity: 1, price: 228000, subtotal: 228000, product: { name: pBy("p5").name, category: pBy("p5").category } },
      ],
    },
    {
      id: "s2",
      invoiceNumber: "TRX-DEMO-1002",
      totalAmount: 250000,
      paidAmount: 250000,
      changeAmount: 0,
      paymentMethod: "QRIS",
      cashierId: "u_kasir",
      cashier: { name: "Kasir Berkah Jaya (Demo)" },
      createdAt: daysAgoIso(0, 1),
      items: [
        { id: "si3", productId: "p1", quantity: 1, price: 175000, subtotal: 175000, product: { name: pBy("p1").name, category: pBy("p1").category } },
        { id: "si4", productId: "p13", quantity: 3, price: 25000, subtotal: 75000, product: { name: pBy("p13").name, category: pBy("p13").category } },
      ],
    },
    {
      id: "s3",
      invoiceNumber: "TRX-DEMO-0998",
      totalAmount: 1170000,
      paidAmount: 1170000,
      changeAmount: 0,
      paymentMethod: "DEBIT",
      cashierId: "u_owner",
      cashier: { name: "Pemilik Toko (Demo)" },
      createdAt: daysAgoIso(1, 0),
      items: [
        { id: "si5", productId: "p2", quantity: 1, price: 925000, subtotal: 925000, product: { name: pBy("p2").name, category: pBy("p2").category } },
        { id: "si6", productId: "p8", quantity: 1, price: 245000, subtotal: 245000, product: { name: pBy("p8").name, category: pBy("p8").category } },
      ],
    },
    {
      id: "s4",
      invoiceNumber: "TRX-DEMO-0995",
      totalAmount: 650000,
      paidAmount: 650000,
      changeAmount: 0,
      paymentMethod: "CASH",
      cashierId: "u_kasir",
      cashier: { name: "Kasir Berkah Jaya (Demo)" },
      createdAt: daysAgoIso(2, 0),
      items: [
        { id: "si7", productId: "p6", quantity: 2, price: 325000, subtotal: 650000, product: { name: pBy("p6").name, category: pBy("p6").category } },
      ],
    },
    {
      id: "s5",
      invoiceNumber: "TRX-DEMO-0991",
      totalAmount: 810000,
      paidAmount: 810000,
      changeAmount: 0,
      paymentMethod: "QRIS",
      cashierId: "u_owner",
      cashier: { name: "Pemilik Toko (Demo)" },
      createdAt: daysAgoIso(3, 0),
      items: [
        { id: "si8", productId: "p9", quantity: 2, price: 405000, subtotal: 810000, product: { name: pBy("p9").name, category: pBy("p9").category } },
      ],
    },
  ];

  const purchases: DemoPurchase[] = [
    {
      id: "po1",
      supplierId: "sup1",
      supplier: { id: "sup1", name: "BANDAR TELUR" },
      totalAmount: 1875000,
      createdBy: { name: "Pemilik Toko (Demo)" },
      createdAt: daysAgoIso(2, 0),
      items: [
        {
          id: "poi1",
          productId: "p9",
          quantity: 5,
          cost: 375000,
          subtotal: 1875000,
          product: { name: "Telur 15_Kg", sku: "TLR-001" },
        },
      ],
    },
  ];

  const movements: DemoMovement[] = [
    { id: "m1", productId: "p9", product: { name: "Telur 15_Kg" }, type: "OUT", quantity: 1, reason: "Penjualan TRX-DEMO-1001", user: { name: "Kasir Berkah Jaya (Demo)" }, createdAt: daysAgoIso(0, 2) },
    { id: "m2", productId: "p1", product: { name: "Gula Merah /bal 10 kg" }, type: "OUT", quantity: 1, reason: "Penjualan TRX-DEMO-1002", user: { name: "Kasir Berkah Jaya (Demo)" }, createdAt: daysAgoIso(0, 1) },
    { id: "m3", productId: "p9", product: { name: "Telur 15_Kg" }, type: "IN", quantity: 5, reason: "Restock dari BANDAR TELUR", user: { name: "Pemilik Toko (Demo)" }, createdAt: daysAgoIso(2, 0) },
  ];

  return {
    activeRole: initialRole,
    categories,
    products,
    users,
    sales,
    purchases,
    movements,
    permissions: {
      enabled: true,
      perms: {
        dashboard: true,
        kasir: true,
        produk: false,
        prediksi: false,
        stok: false,
        pembelian: false,
        laporan: false,
      },
    },
  };
}

let state: DemoStoreState = createInitialState("ADMIN");
let originalFetch: typeof window.fetch | null = null;
let installed = false;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function getCurrentDemoUser(): DemoUser {
  if (state.activeRole === "ADMIN") {
    return state.users.find((u) => u.role === "ADMIN") || state.users[0];
  }
  return state.users.find((u) => u.role === "KASIR") || state.users[0];
}

async function handleDemoApi(urlStr: string, init?: RequestInit): Promise<Response> {
  const method = (init?.method || "GET").toUpperCase();
  const parsedUrl = new URL(urlStr, window.location.origin);
  const pathname = parsedUrl.pathname;
  const searchParams = parsedUrl.searchParams;
  let body: Record<string, unknown> = {};
  if (init?.body && typeof init.body === "string") {
    try {
      body = JSON.parse(init.body);
    } catch {
      body = {};
    }
  }

  // 1. /api/auth/me
  if (pathname === "/api/auth/me") {
    const u = getCurrentDemoUser();
    return jsonResponse({
      user: {
        id: u.id,
        username: u.username,
        name: u.name,
        role: u.role,
        status: u.status,
        authSource: "local",
      },
    });
  }

  // 2. /api/permissions
  if (pathname === "/api/permissions") {
    if (method === "GET") {
      return jsonResponse(state.permissions);
    }
    if (method === "PUT") {
      if (state.activeRole !== "ADMIN") {
        return jsonResponse({ error: "Hanya Pemilik Toko yang dapat mengubah izin." }, 403);
      }
      state.permissions = {
        enabled: typeof body.enabled === "boolean" ? body.enabled : state.permissions.enabled,
        perms: (body.perms as Record<string, boolean>) || state.permissions.perms,
      };
      return jsonResponse({ ...state.permissions, saved: true });
    }
  }

  // 3. /api/dashboard
  if (pathname === "/api/dashboard") {
    const period = searchParams.get("period") || "today";
    const now = new Date();
    const start = new Date(now);
    if (period === "30d") start.setDate(now.getDate() - 30);
    else if (period === "7d") start.setDate(now.getDate() - 7);
    else start.setHours(0, 0, 0, 0);

    const periodSales = state.sales.filter((s) => new Date(s.createdAt) >= start);
    const totalSales = periodSales.reduce((acc, s) => acc + s.totalAmount, 0);

    const lowStockProducts = state.products
      .filter((p) => p.stock <= p.minStock)
      .sort((a, b) => a.stock - b.stock);

    // 7-day trend
    const salesTrend: { day: string; amount: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dayKey = d.toISOString().slice(0, 10);
      const amount = state.sales
        .filter((s) => s.createdAt.slice(0, 10) === dayKey)
        .reduce((acc, s) => acc + s.totalAmount, 0);
      salesTrend.push({ day: DAY_NAMES[d.getDay()], amount });
    }

    // Top products
    const aggMap = new Map<string, { soldQty: number; revenue: number }>();
    for (const s of periodSales) {
      for (const item of s.items) {
        const cur = aggMap.get(item.productId) || { soldQty: 0, revenue: 0 };
        aggMap.set(item.productId, {
          soldQty: cur.soldQty + item.quantity,
          revenue: cur.revenue + item.subtotal,
        });
      }
    }
    const topProducts = state.products
      .map((p) => {
        const a = aggMap.get(p.id);
        return {
          id: p.id,
          name: p.name,
          category: p.category.name,
          soldQty: a?.soldQty || 0,
          revenue: a?.revenue || 0,
          stock: p.stock,
          minStock: p.minStock,
        };
      })
      .filter((x) => x.soldQty > 0)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    return jsonResponse({
      totalSales,
      transactionCount: periodSales.length,
      criticalStockCount: lowStockProducts.length,
      lowStockCount: lowStockProducts.length,
      totalProducts: state.products.length,
      categoryCount: state.categories.length,
      lowStockProducts,
      salesTrend,
      topProducts,
    });
  }

  // 4. /api/categories
  if (pathname === "/api/categories") {
    if (method === "GET") {
      return jsonResponse(state.categories);
    }
    if (method === "POST") {
      const name = String(body.name || "").trim();
      if (!name) return jsonResponse({ error: "Nama kategori wajib diisi" }, 400);
      const exists = state.categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
      if (exists) return jsonResponse(exists);
      const created = { id: `c_${Date.now()}`, name };
      state.categories = [...state.categories, created];
      return jsonResponse(created, 201);
    }
  }

  // 5. /api/products & /api/products/[id]
  if (pathname === "/api/products") {
    if (method === "GET") {
      return jsonResponse(state.products);
    }
    if (method === "POST") {
      const cat =
        state.categories.find((c) => c.id === body.categoryId) || state.categories[0];
      const created: DemoProduct = {
        id: `p_${Date.now()}`,
        name: String(body.name || "Produk Demo"),
        sku: String(body.sku || `DM-${Math.floor(100 + Math.random() * 899)}`),
        barcode: body.barcode ? String(body.barcode) : null,
        buyPrice: Number(body.buyPrice) || 0,
        sellPrice: Number(body.sellPrice) || 0,
        stock: Number(body.stock) || 0,
        minStock: Number(body.minStock) || 5,
        categoryId: cat.id,
        category: cat,
        createdAt: new Date().toISOString(),
      };
      state.products = [created, ...state.products];
      return jsonResponse(created, 201);
    }
  }

  if (pathname.startsWith("/api/products/")) {
    const id = pathname.replace("/api/products/", "");
    if (method === "PATCH" || method === "PUT") {
      const idx = state.products.findIndex((p) => p.id === id);
      if (idx === -1) return jsonResponse({ error: "Produk tidak ditemukan" }, 404);
      const prev = state.products[idx];
      const cat: DemoCategory =
        (typeof body.categoryId === "string"
          ? state.categories.find((c) => c.id === body.categoryId)
          : undefined) || prev.category;
      const updated: DemoProduct = {
        ...prev,
        ...(body.name !== undefined ? { name: String(body.name) } : {}),
        ...(body.sku !== undefined ? { sku: String(body.sku) } : {}),
        ...(body.barcode !== undefined ? { barcode: body.barcode ? String(body.barcode) : null } : {}),
        ...(body.buyPrice !== undefined ? { buyPrice: Number(body.buyPrice) } : {}),
        ...(body.sellPrice !== undefined ? { sellPrice: Number(body.sellPrice) } : {}),
        ...(body.stock !== undefined ? { stock: Number(body.stock) } : {}),
        ...(body.minStock !== undefined ? { minStock: Number(body.minStock) } : {}),
        categoryId: cat.id,
        category: cat,
      };
      state.products[idx] = updated;
      return jsonResponse(updated);
    }
    if (method === "DELETE") {
      state.products = state.products.filter((p) => p.id !== id);
      return jsonResponse({ success: true });
    }
  }

  // 6. /api/transactions (POS Checkout)
  if (pathname === "/api/transactions" && method === "POST") {
    const items = (body.items as Array<{
      id?: string;
      productId?: string;
      quantity: number;
      price?: number;
      sellPrice?: number;
    }>) || [];
    if (items.length === 0) {
      return jsonResponse({ error: "Keranjang belanja tidak boleh kosong" }, 400);
    }

    for (const item of items) {
      const pid = item.productId || item.id || "";
      const prod = state.products.find((p) => p.id === pid);
      if (!prod) return jsonResponse({ error: "Produk tidak ditemukan" }, 400);
      if (prod.stock < Number(item.quantity)) {
        return jsonResponse(
          { error: `Stok "${prod.name}" tidak mencukupi (tersisa ${prod.stock})` },
          400
        );
      }
    }

    const cashier =
      state.users.find((u) => u.id === body.cashierId) || getCurrentDemoUser();
    const invoiceNumber = `TRX-DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    const saleItems: DemoSaleItem[] = items.map((item, idx) => {
      const pid = item.productId || item.id || "";
      const prod = state.products.find((p) => p.id === pid)!;
      const qty = Number(item.quantity);
      const price = Number(item.price ?? item.sellPrice ?? prod.sellPrice);
      prod.stock = Math.max(0, prod.stock - qty);

      state.movements = [
        {
          id: `m_${Date.now()}_${idx}`,
          productId: prod.id,
          product: { name: prod.name },
          type: "OUT",
          quantity: qty,
          reason: `Penjualan ${invoiceNumber}`,
          user: { name: cashier.name },
          createdAt: nowIso,
        },
        ...state.movements,
      ];

      return {
        id: `si_${Date.now()}_${idx}`,
        productId: prod.id,
        quantity: qty,
        price,
        subtotal: price * qty,
        product: { name: prod.name, category: prod.category },
      };
    });

    const newSale: DemoSale = {
      id: `s_${Date.now()}`,
      invoiceNumber,
      totalAmount: Number(body.totalAmount),
      paidAmount: Number(body.paidAmount),
      changeAmount: Number(body.changeAmount),
      paymentMethod: String(body.paymentMethod || "CASH").toUpperCase(),
      cashierId: cashier.id,
      cashier: { name: cashier.name },
      items: saleItems,
      createdAt: nowIso,
    };
    state.sales = [newSale, ...state.sales];
    return jsonResponse({ success: true, transaction: newSale }, 201);
  }

  // 7. /api/stock
  if (pathname === "/api/stock") {
    if (method === "GET") {
      return jsonResponse({
        products: state.products,
        movements: state.movements,
      });
    }
    if (method === "PATCH") {
      const prod = state.products.find((p) => p.id === body.productId);
      if (!prod) return jsonResponse({ error: "Produk tidak ditemukan" }, 404);
      const newStock = Number(body.newStock);
      const diff = newStock - prod.stock;
      prod.stock = Math.max(0, newStock);
      if (typeof body.minStock === "number") prod.minStock = body.minStock;
      const actor = getCurrentDemoUser();
      state.movements = [
        {
          id: `m_${Date.now()}`,
          productId: prod.id,
          product: { name: prod.name },
          type: (String(body.type || (diff > 0 ? "IN" : diff < 0 ? "OUT" : "ADJUSTMENT")) as
            | "IN"
            | "OUT"
            | "ADJUSTMENT"),
          quantity: Math.abs(diff),
          reason: String(body.reason || "Penyesuaian stok"),
          user: { name: actor.name },
          createdAt: new Date().toISOString(),
        },
        ...state.movements,
      ];
      return jsonResponse({ product: prod });
    }
  }

  // 8. /api/purchases
  if (pathname === "/api/purchases") {
    if (method === "GET") {
      return jsonResponse({ purchases: state.purchases });
    }
    if (method === "POST") {
      const supplierName = String(body.supplierName || "BANDAR TELUR");
      const items = (body.items as Array<{
        productId: string;
        quantity: number;
        buyPrice: number;
        subtotal: number;
      }>) || [];
      const actor = getCurrentDemoUser();
      const nowIso = new Date().toISOString();

      const mappedItems = items.map((item, idx) => {
        const prod = state.products.find((p) => p.id === item.productId);
        const qty = Number(item.quantity);
        if (prod) {
          prod.stock += qty;
          prod.buyPrice = Number(item.buyPrice) || prod.buyPrice;
          state.movements = [
            {
              id: `m_${Date.now()}_${idx}`,
              productId: prod.id,
              product: { name: prod.name },
              type: "IN",
              quantity: qty,
              reason: `Restock dari ${supplierName}`,
              user: { name: actor.name },
              createdAt: nowIso,
            },
            ...state.movements,
          ];
        }
        return {
          id: `poi_${Date.now()}_${idx}`,
          productId: item.productId,
          quantity: qty,
          cost: Number(item.buyPrice),
          subtotal: Number(item.subtotal),
          product: { name: prod?.name || "Produk", sku: prod?.sku || "-" },
        };
      });

      const created: DemoPurchase = {
        id: `po_${Date.now()}`,
        supplierId: "sup_demo",
        supplier: { id: "sup_demo", name: supplierName },
        totalAmount: Number(body.totalAmount),
        createdBy: { name: actor.name },
        items: mappedItems,
        createdAt: nowIso,
      };
      state.purchases = [created, ...state.purchases];
      return jsonResponse(created, 201);
    }
  }

  // 9. /api/prediksi
  if (pathname === "/api/prediksi") {
    const result = state.products.map((p) => {
      const sold30 = state.sales.reduce((sum, s) => {
        const qty = s.items
          .filter((i) => i.productId === p.id)
          .reduce((a, b) => a + b.quantity, 0);
        return sum + qty;
      }, 0);
      const rataRataHari = Number(Math.max(0.4, sold30 / 7).toFixed(1));
      const prediksi7Hari = Math.ceil(rataRataHari * 7);
      const safety = Math.ceil(rataRataHari * 3);
      const saranRestock = Math.max(0, prediksi7Hari + safety - p.stock);
      const statusUrgensi =
        p.stock <= 0 || p.stock <= Math.floor(p.minStock / 2)
          ? "KRITIS"
          : p.stock <= p.minStock || saranRestock > 0
          ? "PERLU RESTOCK"
          : "AMAN";
      return {
        id: p.id,
        nama: p.name,
        kategori: p.category.name,
        stokSaatIni: p.stock,
        minStock: p.minStock,
        rataRataHari,
        prediksi7Hari,
        saranRestock,
        statusUrgensi,
      };
    });
    return jsonResponse(result);
  }

  // 10. /api/reports/sales
  if (pathname === "/api/reports/sales") {
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const filtered = state.sales.filter((s) => {
      const d = new Date(s.createdAt).getTime();
      if (startDate && d < new Date(startDate).getTime()) return false;
      if (endDate) {
        const end = new Date(endDate);
        if (/^\d{4}-\d{2}-\d{2}$/.test(endDate)) end.setUTCHours(23, 59, 59, 999);
        if (d > end.getTime()) return false;
      }
      return true;
    });
    return jsonResponse(filtered);
  }

  // 11. /api/users
  if (pathname === "/api/users") {
    if (method === "GET") {
      return jsonResponse({ users: state.users });
    }
    if (method === "POST") {
      const created: DemoUser = {
        id: `u_${Date.now()}`,
        username: String(body.username || "").trim(),
        name: String(body.name || "").trim(),
        role: body.role === "ADMIN" ? "ADMIN" : "KASIR",
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
      };
      state.users = [...state.users, created];
      return jsonResponse({ user: created }, 201);
    }
    if (method === "PATCH") {
      const target = state.users.find((u) => u.id === body.id);
      if (!target) return jsonResponse({ error: "Pengguna tidak ditemukan" }, 404);
      if (body.name) target.name = String(body.name);
      if (body.username) target.username = String(body.username);
      if (body.role && target.username !== "admin") {
        target.role = body.role === "ADMIN" ? "ADMIN" : "KASIR";
      }
      if (body.status && target.username !== "admin") {
        target.status = body.status as "ACTIVE" | "PENDING" | "SUSPENDED";
      }
      return jsonResponse({ user: target });
    }
    if (method === "DELETE") {
      const id = searchParams.get("id");
      const target = state.users.find((u) => u.id === id);
      if (target?.username === "admin") {
        return jsonResponse({ error: "Pemilik utama tidak dapat dihapus." }, 400);
      }
      state.users = state.users.filter((u) => u.id !== id);
      return jsonResponse({ message: "Pengguna dihapus" });
    }
  }

  return jsonResponse({ error: "Endpoint demo tidak ditemukan" }, 404);
}

export function installDemoSandboxFetch() {
  if (typeof window === "undefined" || installed) return;
  originalFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const urlStr =
      typeof input === "string"
        ? input
        : input instanceof URL
        ? input.toString()
        : input.url;

    const isLocalApi =
      urlStr.startsWith("/api/") ||
      urlStr.startsWith(`${window.location.origin}/api/`);

    if (isLocalApi) {
      return handleDemoApi(urlStr, init);
    }
    return originalFetch!(input, init);
  };
  installed = true;
}

export function uninstallDemoSandboxFetch() {
  if (typeof window === "undefined" || !installed || !originalFetch) return;
  window.fetch = originalFetch;
  originalFetch = null;
  installed = false;
}

export function setDemoSandboxRole(role: DemoRole) {
  state.activeRole = role;
}

export function getDemoSandboxPermissions() {
  return state.permissions;
}

export function getDemoSandboxLowStock() {
  return state.products
    .filter((p) => p.stock <= p.minStock)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 6);
}

export function resetDemoSandbox(role: DemoRole = "ADMIN") {
  state = createInitialState(role);
}
