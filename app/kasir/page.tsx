"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Banknote,
  QrCode,
  CreditCard,
  CheckCircle2,
  Printer,
  MessageCircle,
  X,
  ShoppingCart,
} from "lucide-react";
import {
  buildWhatsAppReceiptUrl,
  formatRupiah,
  getInitials,
  getProductStatus,
  inferUnit,
} from "@/lib/format";

type PaymentMethod = "CASH" | "QRIS" | "DEBIT";

interface ProductItem {
  id: string;
  name: string;
  sku?: string | null;
  barcode?: string | null;
  categoryName: string;
  sellPrice: number;
  stock: number;
  minStock: number;
  unit: string;
}

interface CashierUser {
  id: string;
  name: string;
  role: string;
}

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  stock: number;
  unit: string;
}

interface ReceiptData {
  invoiceNumber: string;
  cashierName: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  changeAmount: number;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

const PAYMENT_OPTIONS: { key: PaymentMethod; label: string; icon: React.ElementType }[] = [
  { key: "CASH", label: "Tunai", icon: Banknote },
  { key: "QRIS", label: "QRIS", icon: QrCode },
  { key: "DEBIT", label: "Debit", icon: CreditCard },
];

export default function KasirPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [cashiers, setCashiers] = useState<CashierUser[]>([]);
  const [selectedCashierId, setSelectedCashierId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState<number>(0);

  // Payment modal state
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [paidInput, setPaidInput] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchInitial() {
      try {
        const [resProd, resUsers, resMe] = await Promise.all([
          fetch("/api/products", { cache: "no-store" }),
          fetch("/api/users", { cache: "no-store" }),
          fetch("/api/auth/me", { cache: "no-store" }),
        ]);

        if (!active) return;

        if (resProd.ok) {
          const raw = await resProd.json();
          if (Array.isArray(raw)) {
            const mapped: ProductItem[] = raw.map(
              (p: {
                id: string;
                name: string;
                sku?: string | null;
                barcode?: string | null;
                sellPrice: number;
                stock: number;
                minStock?: number;
                category?: { name: string } | null;
              }) => ({
                id: p.id,
                name: p.name,
                sku: p.sku || null,
                barcode: p.barcode || null,
                categoryName: p.category?.name || "Umum",
                sellPrice: Number(p.sellPrice || 0),
                stock: Number(p.stock || 0),
                minStock: Number(p.minStock || 5),
                unit: inferUnit(p.name, p.category?.name),
              })
            );
            setProducts(mapped);
          }
        }

        const meData = resMe.ok ? await resMe.json() : null;
        if (resUsers.ok) {
          const userData = await resUsers.json();
          const list: CashierUser[] = (userData.users || []).filter(
            (u: CashierUser & { status?: string }) => !u.status || u.status === "ACTIVE"
          );
          setCashiers(list);
          if (meData?.user?.id) {
            setSelectedCashierId((prev) => prev || meData.user.id);
          } else if (list.length > 0) {
            setSelectedCashierId((prev) => prev || list[0].id);
          }
        }
      } catch (err) {
        console.error("Gagal memuat katalog kasir:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchInitial();
    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchInitial();
      }
    }, 20000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [refreshKey]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.categoryName)));
    return ["Semua", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((prod) => {
      const matchSearch =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        (prod.sku || "").toLowerCase().includes(q) ||
        (prod.barcode || "").toLowerCase().includes(q);
      const matchCat =
        selectedCategory === "Semua" || prod.categoryName === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [products, search, selectedCategory]);

  const addToCart = (prod: ProductItem) => {
    if (prod.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === prod.id);
      if (existing) {
        if (existing.quantity >= prod.stock) return prev;
        return prev.map((item) =>
          item.productId === prod.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          price: prod.sellPrice,
          quantity: 1,
          stock: prod.stock,
          unit: prod.unit,
        },
      ];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty > item.stock) return item;
          return nextQty > 0 ? { ...item, quantity: nextQty } : null;
        })
        .filter((x): x is CartItem => Boolean(x))
    );
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );
  const totalAmount = Math.max(0, subtotal - discount);
  const paidNum = paymentMethod === "CASH" ? Number(paidInput) || 0 : totalAmount;
  const changeAmount = Math.max(0, paidNum - totalAmount);
  const isCashInsufficient = paymentMethod === "CASH" && paidNum < totalAmount;

  const quickCashPresets = useMemo(() => {
    if (totalAmount <= 0) return [50000, 100000];
    const rounded50 = Math.ceil(totalAmount / 50000) * 50000;
    const rounded100 = Math.ceil(totalAmount / 100000) * 100000;
    return Array.from(new Set([totalAmount, rounded50, rounded100])).slice(0, 3);
  }, [totalAmount]);

  const handleOpenPayment = () => {
    if (cart.length === 0) return;
    setPaidInput(String(totalAmount));
    setPaymentModalOpen(true);
  };

  const handleConfirmTransaction = async () => {
    if (cart.length === 0 || isCashInsufficient || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          })),
          totalAmount,
          paidAmount: paidNum,
          changeAmount,
          paymentMethod,
          cashierId: selectedCashierId || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.error || "Gagal menyimpan transaksi ke database.");
        return;
      }

      const activeCashier =
        data?.transaction?.cashier?.name ||
        cashiers.find((c) => c.id === selectedCashierId)?.name ||
        "Kasir";

      setReceipt({
        invoiceNumber: data?.transaction?.invoiceNumber || "TRX",
        cashierName: activeCashier,
        items: [...cart],
        subtotal,
        discount,
        totalAmount,
        paidAmount: paidNum,
        changeAmount,
        paymentMethod,
        createdAt: new Date().toLocaleString("id-ID"),
      });
      setPaymentModalOpen(false);
      setCart([]);
      setDiscount(0);
      setRefreshKey((k) => k + 1);
    } catch {
      alert("Terjadi kesalahan jaringan saat menyimpan transaksi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.14em] text-[#16845B] uppercase mb-1">
            Transaksi Baru
          </p>
          <h1 className="text-[26px] font-extrabold tracking-tight text-[#182230] leading-tight">
            Kasir / POS
          </h1>
          <p className="text-[13px] text-[#778397] mt-1">
            Pilih produk yang tersedia, hitung total, dan simpan transaksi langsung ke database.
          </p>
        </div>

        {cashiers.length > 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-semibold text-[#778397]">Kasir:</span>
            <select
              value={selectedCashierId}
              onChange={(e) => setSelectedCashierId(e.target.value)}
              className="h-10 px-3 rounded-xl bg-white border border-[#E8EDF3] text-xs font-bold text-[#182230]"
            >
              {cashiers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Kiri: Katalog Produk */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs p-5 space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9AA4B2]"
              />
              <input
                type="text"
                placeholder="Cari nama, SKU, atau barcode produk..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] text-[13px] text-[#182230] placeholder:text-[#9AA4B2] focus:bg-white focus:border-[#16845B] focus:outline-none transition"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-white border border-[#E8EDF3] text-[13px] font-medium text-[#182230] focus:border-[#16845B] focus:outline-none min-w-[160px]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "Semua" ? "Semua kategori" : cat}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="py-16 text-center text-xs text-[#778397]">
              Memuat katalog produk dari database...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-sm font-bold text-[#182230]">Belum ada produk ditemukan</p>
              <p className="text-xs text-[#778397]">
                Tambahkan barang di menu Data Produk untuk mulai berjualan.
              </p>
              <Link
                href="/produk"
                className="inline-flex h-10 px-4 rounded-xl bg-[#16845B] text-white text-xs font-bold items-center"
              >
                Buka Data Produk
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((prod) => {
                const status = getProductStatus(prod.stock, prod.minStock);
                const inCart = cart.find((c) => c.productId === prod.id);
                const outOfStock = prod.stock <= 0;

                return (
                  <div
                    key={prod.id}
                    onClick={() => !outOfStock && addToCart(prod)}
                    className={`rounded-2xl border p-4 flex flex-col justify-between transition ${
                      outOfStock
                        ? "border-[#E8EDF3] bg-[#FAFBFD]"
                        : inCart
                        ? "cursor-pointer border-[#16845B] bg-white shadow-sm"
                        : "cursor-pointer border-[#E8EDF3] bg-white hover:border-[#16845B]/50 hover:shadow-sm"
                    }`}
                  >
                    <div className="relative h-24 rounded-xl bg-[#F3F8F5] flex items-center justify-center mb-3.5">
                      <span
                        className={`text-lg font-extrabold tracking-tight ${
                          outOfStock ? "text-[#9AA4B2]" : "text-[#16845B]"
                        }`}
                      >
                        {getInitials(prod.name)}
                      </span>
                      <span
                        className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          status === "Aman"
                            ? "bg-white text-[#16845B]"
                            : status === "Menipis"
                            ? "bg-[#FFF3DF] text-[#C27816]"
                            : "bg-[#FEECEE] text-[#D6453D]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            status === "Aman"
                              ? "bg-[#16845B]"
                              : status === "Menipis"
                              ? "bg-[#D18B24]"
                              : "bg-[#ED695F]"
                          }`}
                        />
                        {status}
                      </span>
                      {inCart && (
                        <span className="absolute top-2.5 left-2.5 w-6 h-6 rounded-full bg-[#16845B] text-white text-[11px] font-bold flex items-center justify-center shadow-xs">
                          {inCart.quantity}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-[13px] font-bold text-[#182230] line-clamp-1">
                        {prod.name}
                      </h3>
                      <p className="text-[11px] text-[#778397] mt-0.5">
                        {prod.categoryName} · {prod.stock} {prod.unit}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#F0F3F7] flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[13px] font-extrabold text-[#16845B]">
                          {formatRupiah(prod.sellPrice)}
                        </span>
                        <span className="text-[11px] text-[#9AA4B2]">/{prod.unit}</span>
                      </div>
                      {outOfStock ? (
                        <Link
                          href={`/pembelian?productId=${prod.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="px-2.5 py-1.5 rounded-lg bg-[#FFF3DF] text-[#B87316] text-[11px] font-bold hover:underline"
                        >
                          Restock
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(prod);
                          }}
                          className="w-8 h-8 rounded-lg bg-[#E8F7EF] text-[#16845B] hover:bg-[#16845B] hover:text-white flex items-center justify-center transition"
                          aria-label={`Tambah ${prod.name}`}
                        >
                          <Plus size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Kanan: Panel Keranjang */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs p-5 xl:sticky xl:top-[94px] flex flex-col">
          <div className="flex items-start justify-between pb-4 border-b border-[#E8EDF3]">
            <div>
              <h2 className="text-[15px] font-bold text-[#182230]">Keranjang</h2>
              <p className="text-xs text-[#778397] mt-0.5">{cart.length} jenis produk</p>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs font-bold text-[#ED695F] hover:underline"
              >
                Kosongkan
              </button>
            )}
          </div>

          <div className="py-4 space-y-3 max-h-[340px] overflow-y-auto">
            {cart.length === 0 ? (
              <div className="py-10 text-center text-[#9AA4B2]">
                <ShoppingCart size={32} className="mx-auto mb-2 opacity-40" />
                <p className="text-xs">Belum ada barang di keranjang.</p>
                <p className="text-[11px] mt-1">
                  Klik produk berstok di sebelah kiri untuk mulai transaksi.
                </p>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-start justify-between gap-3 pb-3 border-b border-[#F0F3F7] last:border-b-0 last:pb-0"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#F1F5F9] text-[#475569] text-[11px] font-extrabold flex items-center justify-center shrink-0">
                      {getInitials(item.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-[#182230] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#778397]">
                        {formatRupiah(item.price)}/{item.unit}
                      </p>
                      <div className="mt-2 inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateQty(item.productId, -1)}
                          className="w-7 h-7 rounded-lg border border-[#E8EDF3] bg-[#FAFBFD] hover:bg-[#F0F3F7] flex items-center justify-center text-[#182230]"
                          aria-label="Kurangi jumlah"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-[#182230]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.productId, 1)}
                          className="w-7 h-7 rounded-lg border border-[#E8EDF3] bg-[#FAFBFD] hover:bg-[#F0F3F7] flex items-center justify-center text-[#182230]"
                          aria-label="Tambah jumlah"
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateQty(item.productId, -item.quantity)}
                          className="ml-1 p-1.5 rounded-lg text-[#9AA4B2] hover:text-[#ED695F] hover:bg-[#FEECEE]"
                          aria-label="Hapus item"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[13px] font-bold text-[#182230]">
                      {formatRupiah(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="pt-4 border-t border-[#E8EDF3] space-y-2.5">
            <div className="flex justify-between text-xs text-[#778397]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#182230]">{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#778397]">
              <span>Diskon (Rp)</span>
              <input
                type="number"
                min={0}
                max={subtotal}
                value={discount || ""}
                onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                placeholder="0"
                className="w-24 text-right px-2 py-1 rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] text-xs font-semibold text-[#182230]"
              />
            </div>

            <div className="pt-3 border-t border-[#E8EDF3] flex items-baseline justify-between">
              <span className="text-sm font-bold text-[#182230]">Total</span>
              <span className="text-2xl font-extrabold tracking-tight text-[#16845B]">
                {formatRupiah(totalAmount)}
              </span>
            </div>

            <button
              type="button"
              disabled={cart.length === 0}
              onClick={handleOpenPayment}
              className="mt-2 w-full h-12 rounded-xl bg-[#16845B] hover:bg-[#116E4B] disabled:bg-[#CBD5E1] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition"
            >
              Lanjut pembayaran <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Pembayaran */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#182230]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8EDF3] space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3]">
              <div>
                <h3 className="text-base font-bold text-[#182230]">Pembayaran Transaksi</h3>
                <p className="text-xs text-[#778397]">Pilih metode dan konfirmasi pembayaran</p>
              </div>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="p-1.5 text-[#778397] hover:text-[#182230]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#E8F7EF] flex items-center justify-between">
              <span className="text-xs font-bold text-[#16845B]">Total Tagihan</span>
              <span className="text-xl font-extrabold text-[#16845B]">
                {formatRupiah(totalAmount)}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#182230] mb-2">
                Metode Pembayaran
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PAYMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setPaymentMethod(opt.key)}
                      className={`flex flex-col items-center py-3 rounded-xl border text-xs font-bold transition ${
                        active
                          ? "border-[#16845B] bg-[#E8F7EF] text-[#16845B]"
                          : "border-[#E8EDF3] text-[#778397] hover:bg-[#F6F8FB]"
                      }`}
                    >
                      <Icon size={18} className="mb-1" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {paymentMethod === "CASH" && (
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-[#182230]">
                  Uang Diterima (Rp)
                </label>
                <input
                  type="number"
                  value={paidInput}
                  onChange={(e) => setPaidInput(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-base font-bold text-[#182230] focus:bg-white focus:border-[#16845B] focus:outline-none"
                />
                <div className="flex flex-wrap gap-2">
                  {quickCashPresets.map((nominal) => (
                    <button
                      key={nominal}
                      type="button"
                      onClick={() => setPaidInput(String(nominal))}
                      className="px-3 py-1.5 rounded-lg bg-[#F6F8FB] border border-[#E8EDF3] text-xs font-semibold text-[#182230] hover:border-[#16845B]"
                    >
                      {formatRupiah(nominal)}
                    </button>
                  ))}
                </div>
                {isCashInsufficient ? (
                  <p className="text-xs font-semibold text-[#D6453D]">
                    Uang diterima kurang {formatRupiah(totalAmount - paidNum)}
                  </p>
                ) : (
                  <div className="flex justify-between text-xs font-bold text-[#16845B] pt-1">
                    <span>Kembalian</span>
                    <span>{formatRupiah(changeAmount)}</span>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="flex-1 h-11 rounded-xl border border-[#E8EDF3] text-xs font-bold text-[#637083] hover:bg-[#F6F8FB]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isCashInsufficient || submitting}
                onClick={handleConfirmTransaction}
                className="flex-1 h-11 rounded-xl bg-[#16845B] hover:bg-[#116E4B] disabled:bg-[#CBD5E1] text-white text-xs font-bold shadow-xs transition"
              >
                {submitting ? "Menyimpan..." : "Konfirmasi & Selesai"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Struk Berhasil */}
      {receipt && (
        <div className="fixed inset-0 z-50 bg-[#182230]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-[#E8EDF3] space-y-4">
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-[#E8F7EF] text-[#16845B] flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="text-base font-extrabold text-[#182230]">Transaksi Tersimpan!</h3>
              <p className="text-xs text-[#778397] mt-0.5">
                Toko Sembako Berkah Jaya · {receipt.invoiceNumber}
              </p>
              <p className="text-[11px] text-[#9AA4B2]">Kasir: {receipt.cashierName}</p>
            </div>

            <div className="bg-[#FAFBFD] border border-[#E8EDF3] rounded-xl p-4 space-y-2 text-xs">
              {receipt.items.map((item) => (
                <div key={item.productId} className="flex justify-between">
                  <span className="text-[#4B5563]">
                    {item.name} ({item.quantity} {item.unit})
                  </span>
                  <span className="font-bold text-[#182230]">
                    {formatRupiah(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="pt-2 mt-2 border-t border-dashed border-[#D7DFE9] space-y-1">
                <div className="flex justify-between font-bold text-[#182230]">
                  <span>Total ({receipt.paymentMethod})</span>
                  <span className="text-[#16845B]">{formatRupiah(receipt.totalAmount)}</span>
                </div>
                {receipt.paymentMethod === "CASH" && (
                  <>
                    <div className="flex justify-between text-[#778397]">
                      <span>Tunai</span>
                      <span>{formatRupiah(receipt.paidAmount)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-[#16845B]">
                      <span>Kembalian</span>
                      <span>{formatRupiah(receipt.changeAmount)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="h-10 rounded-xl border border-[#E8EDF3] text-xs font-bold text-[#182230] hover:bg-[#F6F8FB] flex items-center justify-center gap-1"
              >
                <Printer size={14} /> Cetak
              </button>
              <a
                href={buildWhatsAppReceiptUrl({
                  invoiceNumber: receipt.invoiceNumber,
                  cashierName: receipt.cashierName,
                  paymentMethod: receipt.paymentMethod,
                  items: receipt.items.map((i) => ({
                    name: i.name,
                    quantity: i.quantity,
                    price: i.price,
                    subtotal: i.price * i.quantity,
                  })),
                  totalAmount: receipt.totalAmount,
                  paidAmount: receipt.paidAmount,
                  changeAmount: receipt.changeAmount,
                  createdAt: receipt.createdAt,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 rounded-xl bg-[#25D366]/15 text-[#128C7E] hover:bg-[#25D366]/25 text-xs font-bold flex items-center justify-center gap-1"
              >
                <MessageCircle size={14} /> WA
              </a>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="h-10 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
