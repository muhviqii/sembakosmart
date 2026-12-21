export function getInitials(name: string): string {
  const cleaned = name.trim().replace(/[^a-zA-Z0-9\s]/g, "");
  if (!cleaned) return "PR";
  const words = cleaned.split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[0][1]).toUpperCase();
}

export type StockStatus = "Aman" | "Menipis" | "Kritis" | "Habis";

export function getProductStatus(stock: number, minStock: number = 5): StockStatus {
  if (stock <= 0) return "Habis";
  if (stock <= Math.max(1, Math.floor(minStock * 0.5))) return "Kritis";
  if (stock <= minStock) return "Menipis";
  return "Aman";
}

export function inferUnit(name: string, category?: string): string {
  const lower = `${name} ${category || ""}`.toLowerCase();
  if (lower.includes("/bal") || lower.includes("/ball")) return "bal";
  if (lower.includes("/dus")) return "dus";
  if (lower.includes("50kg") || lower.includes("25kg") || lower.includes("25 kg")) return "sak";
  if (lower.includes("15_kg") || lower.includes("15 kg")) return "peti";
  if (lower.includes("lpg") || lower.includes("gas")) return "tabung";
  if (lower.includes("isi ulang")) return "galon";
  if (lower.includes("1500 ml") || lower.includes("330ml")) return "dus";
  if (lower.includes("curah")) return "jerigen";
  if (lower.includes("minyak") || lower.includes("liter")) return "dus";
  if (lower.includes("kg")) return "kg";
  return "pcs";
}

export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount || 0).toLocaleString("id-ID")}`;
}

export function buildWhatsAppReceiptUrl(params: {
  invoiceNumber: string;
  cashierName: string;
  paymentMethod: string;
  items: Array<{ name: string; quantity: number; price: number; subtotal: number }>;
  totalAmount: number;
  paidAmount: number;
  changeAmount: number;
  createdAt: string;
}): string {
  const lines = [
    "*TOKO SEMBAKO BERKAH JAYA*",
    "Jl. Setu - Serang Cibarusah, Cikarang Selatan",
    "Telp/WA: 087875400070",
    "--------------------------------",
    `No. Nota : ${params.invoiceNumber}`,
    `Tanggal  : ${params.createdAt}`,
    `Kasir    : ${params.cashierName}`,
    "--------------------------------",
    ...params.items.map(
      (i) =>
        `${i.name}\n${i.quantity} x ${formatRupiah(i.price)} = ${formatRupiah(i.subtotal)}`
    ),
    "--------------------------------",
    `*Total   : ${formatRupiah(params.totalAmount)}*`,
    `Metode   : ${params.paymentMethod}`,
    ...(params.paymentMethod === "CASH"
      ? [
          `Bayar    : ${formatRupiah(params.paidAmount)}`,
          `Kembali  : ${formatRupiah(params.changeAmount)}`,
        ]
      : []),
    "--------------------------------",
    "Terima kasih telah berbelanja!",
  ];
  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}
