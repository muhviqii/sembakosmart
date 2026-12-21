export interface DemoProduct {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  categoryId: string;
  categoryName: string;
  unit: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
}

export interface DemoSaleItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface DemoSale {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  paidAmount: number;
  changeAmount: number;
  paymentMethod: string;
  cashierName: string;
  createdAt: string;
  items: DemoSaleItem[];
}

export interface DemoStockMovement {
  id: string;
  productId: string;
  productName: string;
  type: "IN" | "OUT" | "ADJUSTMENT";
  quantity: number;
  reason: string;
  userName: string;
  createdAt: string;
}

export const DEMO_CATEGORIES = [
  { id: "cat-beras", name: "Beras" },
  { id: "cat-minyak", name: "Minyak" },
  { id: "cat-gula", name: "Gula" },
  { id: "cat-protein", name: "Protein" },
  { id: "cat-tepung", name: "Tepung" },
  { id: "cat-makanan", name: "Makanan" },
];

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: "demo-brs-001",
    name: "Beras Ramos Premium",
    sku: "BRS-001",
    barcode: "899000100001",
    categoryId: "cat-beras",
    categoryName: "Beras",
    unit: "kg",
    buyPrice: 13500,
    sellPrice: 15000,
    stock: 48,
    minStock: 10,
  },
  {
    id: "demo-myk-012",
    name: "Minyak Goreng Kita 1L",
    sku: "MYK-012",
    barcode: "899000100012",
    categoryId: "cat-minyak",
    categoryName: "Minyak",
    unit: "botol",
    buyPrice: 15500,
    sellPrice: 17500,
    stock: 8,
    minStock: 10,
  },
  {
    id: "demo-gul-008",
    name: "Gula Pasir Gulaku",
    sku: "GUL-008",
    barcode: "899000100008",
    categoryId: "cat-gula",
    categoryName: "Gula",
    unit: "kg",
    buyPrice: 16000,
    sellPrice: 18000,
    stock: 5,
    minStock: 10,
  },
  {
    id: "demo-tlr-003",
    name: "Telur Ayam Negeri",
    sku: "TLR-003",
    barcode: "899000100003",
    categoryId: "cat-protein",
    categoryName: "Protein",
    unit: "kg",
    buyPrice: 26000,
    sellPrice: 29000,
    stock: 32,
    minStock: 10,
  },
  {
    id: "demo-tpg-022",
    name: "Tepung Terigu Segitiga",
    sku: "TPG-022",
    barcode: "899000100022",
    categoryId: "cat-tepung",
    categoryName: "Tepung",
    unit: "kg",
    buyPrice: 11500,
    sellPrice: 13500,
    stock: 2,
    minStock: 8,
  },
  {
    id: "demo-mie-041",
    name: "Mi Instan Goreng",
    sku: "MIE-041",
    barcode: "899000100041",
    categoryId: "cat-makanan",
    categoryName: "Makanan",
    unit: "pcs",
    buyPrice: 2900,
    sellPrice: 3500,
    stock: 86,
    minStock: 20,
  },
];

export const DEMO_SALES: DemoSale[] = [
  {
    id: "sale-1048",
    invoiceNumber: "TRX-1048",
    totalAmount: 59000,
    paidAmount: 60000,
    changeAmount: 1000,
    paymentMethod: "CASH",
    cashierName: "Syarif",
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    items: [
      { productId: "demo-brs-001", name: "Beras Ramos Premium", quantity: 2, price: 15000, subtotal: 30000 },
      { productId: "demo-tlr-003", name: "Telur Ayam Negeri", quantity: 1, price: 29000, subtotal: 29000 },
    ],
  },
  {
    id: "sale-1047",
    invoiceNumber: "TRX-1047",
    totalAmount: 105000,
    paidAmount: 105000,
    changeAmount: 0,
    paymentMethod: "QRIS",
    cashierName: "Syarif",
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    items: [
      { productId: "demo-myk-012", name: "Minyak Goreng Kita 1L", quantity: 4, price: 17500, subtotal: 70000 },
      { productId: "demo-mie-041", name: "Mi Instan Goreng", quantity: 10, price: 3500, subtotal: 35000 },
    ],
  },
  {
    id: "sale-1046",
    invoiceNumber: "TRX-1046",
    totalAmount: 81000,
    paidAmount: 100000,
    changeAmount: 19000,
    paymentMethod: "CASH",
    cashierName: "Kasir Toko",
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    items: [
      { productId: "demo-gul-008", name: "Gula Pasir Gulaku", quantity: 3, price: 18000, subtotal: 54000 },
      { productId: "demo-tpg-022", name: "Tepung Terigu Segitiga", quantity: 2, price: 13500, subtotal: 27000 },
    ],
  },
];

export const DEMO_WEEKLY_TREND = [
  { day: "Sen", amount: 1850000 },
  { day: "Sel", amount: 2420000 },
  { day: "Rab", amount: 1580000 },
  { day: "Kam", amount: 2890000 },
  { day: "Jum", amount: 2050000 },
  { day: "Sab", amount: 3080000 },
  { day: "Min", amount: 2650000 },
];

export const DEMO_MOVEMENTS: DemoStockMovement[] = [
  {
    id: "mov-1",
    productId: "demo-myk-012",
    productName: "Minyak Goreng Kita 1L",
    type: "OUT",
    quantity: 4,
    reason: "Penjualan TRX-1047",
    userName: "Syarif",
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "mov-2",
    productId: "demo-brs-001",
    productName: "Beras Ramos Premium",
    type: "IN",
    quantity: 25,
    reason: "Restock dari Agen Beras Cikarang",
    userName: "Syarif",
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
  },
  {
    id: "mov-3",
    productId: "demo-tpg-022",
    productName: "Tepung Terigu Segitiga",
    type: "OUT",
    quantity: 2,
    reason: "Penjualan TRX-1046",
    userName: "Kasir Toko",
    createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
  },
];

export function getInitials(name: string): string {
  const cleaned = name.trim().replace(/[^a-zA-Z0-9\s]/g, "");
  if (!cleaned) return "PR";
  const words = cleaned.split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[0][1]).toUpperCase();
}

export function getProductStatus(stock: number, minStock: number = 5): "Aman" | "Menipis" | "Kritis" {
  if (stock <= Math.max(2, Math.floor(minStock * 0.5))) return "Kritis";
  if (stock <= minStock) return "Menipis";
  return "Aman";
}

export function inferUnit(name: string, category?: string): string {
  const lower = `${name} ${category || ""}`.toLowerCase();
  if (lower.includes("minyak") || lower.includes("botol") || lower.includes("1l") || lower.includes("liter")) {
    return "botol";
  }
  if (lower.includes("mi ") || lower.includes("mie") || lower.includes("instan") || lower.includes("sachet")) {
    return "pcs";
  }
  if (lower.includes("beras") || lower.includes("gula") || lower.includes("telur") || lower.includes("tepung") || lower.includes("kg")) {
    return "kg";
  }
  return "pcs";
}

export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount || 0).toLocaleString("id-ID")}`;
}
