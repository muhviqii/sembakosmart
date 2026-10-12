"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Banknote,
  QrCode,
  CreditCard,
  CheckCircle2,
  Package,
  Receipt,
} from "lucide-react";

// Tipe Metode Pembayaran
type PaymentMethod = "cash" | "qris" | "debit";

// Opsi Metode Pembayaran dengan Tipe Ketat
const PAYMENT_METHODS: { key: PaymentMethod; label: string; icon: React.ElementType }[] = [
  { key: "cash", label: "Tunai", icon: Banknote },
  { key: "qris", label: "QRIS", icon: QrCode },
  { key: "debit", label: "Debit", icon: CreditCard },
];

// Mock Data Produk Toko Sembako
const PRODUCTS = [
  { id: "P1", name: "Beras Pandan Wangi 5kg", category: "Beras", price: 78000, stock: 15, unit: "Karung" },
  { id: "P2", name: "Minyak Goreng Kita 1L", category: "Minyak", price: 16500, stock: 3, unit: "Pouch" },
  { id: "P3", name: "Gula Pasir Gulaku 1kg", category: "Bahan Pokok", price: 17500, stock: 5, unit: "Kg" },
  { id: "P4", name: "Telur Ayam Negeri 1kg", category: "Bahan Pokok", price: 28000, stock: 12, unit: "Kg" },
  { id: "P5", name: "Tepung Terigu Segitiga Biru 1kg", category: "Bahan Pokok", price: 12500, stock: 20, unit: "Bungkus" },
  { id: "P6", name: "Kecap Manis Bango 520ml", category: "Bumbu", price: 24000, stock: 8, unit: "Pouch" },
  { id: "P7", name: "Mie Instant Indomie Goreng", category: "Makanan", price: 3100, stock: 120, unit: "Pcs" },
  { id: "P8", name: "Susu Kental Manis Frisian Flag", category: "Minuman", price: 12000, stock: 18, unit: "Kaleng" },
];

const CATEGORIES = ["Semua", "Beras", "Minyak", "Bahan Pokok", "Bumbu", "Makanan", "Minuman"];

interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  stock: number;
}

export default function KasirPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [cashAmount, setCashAmount] = useState<string>("");
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  // Filter Produk berdasarkan Search & Kategori
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((prod) => {
      const matchSearch = prod.name.toLowerCase().includes(search.toLowerCase()) || prod.id.toLowerCase().includes(search.toLowerCase());
      const matchCategory = selectedCategory === "Semua" || prod.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [search, selectedCategory]);

  // Handler Keranjang
  const addToCart = (product: typeof PRODUCTS[0]) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) return prevCart;
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prevCart, { id: product.id, name: product.name, price: product.price, qty: 1, stock: product.stock }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === id) {
            const newQty = item.qty + delta;
            if (newQty > item.stock) return item;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  // Perhitungan Transaksi
  const subtotal = useMemo(() => cart.reduce((acc, item) => acc + item.price * item.qty, 0), [cart]);
  const totalPaidNum = parseFloat(cashAmount) || 0;
  const changeAmount = totalPaidNum - subtotal;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (paymentMethod === "cash" && totalPaidNum < subtotal) return;
    setIsSuccessModalOpen(true);
  };

  const resetCart = () => {
    setCart([]);
    setCashAmount("");
    setIsSuccessModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 pb-28 md:pb-6 flex flex-col lg:flex-row gap-6">
      {/* BAGIAN KIRI: Katalog & Pencarian Produk */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Header & Bar Pencarian */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Cari nama produk / scan barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>

          {/* Filter Kategori Scrollable */}
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid Katalog Produk */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 overflow-y-auto max-h-[calc(100vh-200px)] pr-1">
          {filteredProducts.map((prod) => {
            const inCart = cart.find((item) => item.id === prod.id);
            return (
              <div
                key={prod.id}
                onClick={() => addToCart(prod)}
                className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between group relative overflow-hidden"
              >
                {inCart && (
                  <span className="absolute top-3 right-3 bg-blue-600 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shadow">
                    {inCart.qty}
                  </span>
                )}
                <div>
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:scale-105 transition">
                    <Package size={20} />
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{prod.category}</span>
                  <h3 className="text-sm font-bold text-slate-800 line-clamp-2 mt-0.5">{prod.name}</h3>
                </div>

                <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-50">
                  <div>
                    <p className="text-xs font-bold text-blue-600">Rp {prod.price.toLocaleString("id-ID")}</p>
                    <p className="text-[11px] text-slate-400">Stok: {prod.stock} {prod.unit}</p>
                  </div>
                  <button className="p-2 bg-slate-100 text-slate-700 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition">
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BAGIAN KANAN: Panel Keranjang & Pembayaran */}
      <div className="w-full lg:w-96 bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between h-fit lg:min-h-[calc(100vh-48px)]">
        <div>
          {/* Header Keranjang */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <ShoppingCart size={20} className="text-blue-600" />
              <h2 className="text-base font-bold text-slate-800">Keranjang Belanja</h2>
            </div>
            {cart.length > 0 && (
              <button onClick={() => setCart([])} className="text-xs text-rose-500 hover:underline font-medium">
                Kosongkan
              </button>
            )}
          </div>

          {/* Item Dalam Keranjang */}
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1 mb-4">
            {cart.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <ShoppingCart size={36} className="mx-auto mb-2 opacity-30" />
                <p className="text-xs">Belum ada barang dipilih</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex-1 pr-2">
                    <p className="text-xs font-bold text-slate-800 line-clamp-1">{item.name}</p>
                    <p className="text-xs text-blue-600 font-semibold mt-0.5">
                      Rp {(item.price * item.qty).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.id, 1)}
                      className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100"
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg ml-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Metode & Detail Pembayaran */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          {/* Pilih Metode Pembayaran */}
          <div>
            <label className="text-xs font-bold text-slate-700 mb-2 block">Metode Pembayaran</label>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map((m) => {
                const Icon = m.icon;
                const isSelected = paymentMethod === m.key;
                return (
                  <button
                    key={m.key}
                    onClick={() => setPaymentMethod(m.key)}
                    className={`flex flex-col items-center p-2.5 rounded-xl border text-xs font-semibold transition ${
                      isSelected
                        ? "border-blue-600 bg-blue-50/50 text-blue-600"
                        : "border-slate-200 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <Icon size={18} className="mb-1" />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nominal Uang Tunai */}
          {paymentMethod === "cash" && (
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Uang Diterima (Rp)</label>
              <input
                type="number"
                placeholder="0"
                value={cashAmount}
                onChange={(e) => setCashAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              {totalPaidNum > 0 && changeAmount >= 0 && (
                <p className="text-xs font-semibold text-emerald-600 mt-1">
                  Kembalian: Rp {changeAmount.toLocaleString("id-ID")}
                </p>
              )}
            </div>
          )}

          {/* Rincian Total */}
          <div className="bg-slate-50 p-3 rounded-xl space-y-2 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Total Barang</span>
              <span>{cart.reduce((a, b) => a + b.qty, 0)} Pcs</span>
            </div>
            <div className="flex justify-between font-bold text-slate-800 text-sm pt-2 border-t border-slate-200">
              <span>Total Bayar</span>
              <span className="text-blue-600">Rp {subtotal.toLocaleString("id-ID")}</span>
            </div>
          </div>

          {/* Tombol Proses Transaksi */}
          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || (paymentMethod === "cash" && totalPaidNum < subtotal)}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2"
          >
            <Receipt size={18} />
            Selesaikan Transaksi
          </button>
        </div>
      </div>

      {/* MODAL SUKSES TRANSAKSI */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center space-y-4 animate-in fade-in zoom-in-95">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={36} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">Transaksi Berhasil!</h3>
              <p className="text-xs text-slate-500 mt-1">Pembayaran telah berhasil diproses.</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Metode</span>
                <span className="font-bold uppercase">{paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Transaksi</span>
                <span className="font-bold text-slate-800">Rp {subtotal.toLocaleString("id-ID")}</span>
              </div>
              {paymentMethod === "cash" && (
                <div className="flex justify-between text-emerald-600 font-bold pt-2 border-t border-slate-200">
                  <span>Kembalian</span>
                  <span>Rp {changeAmount.toLocaleString("id-ID")}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={resetCart}
                className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs"
              >
                Cetak Struk
              </button>
              <button
                onClick={resetCart}
                className="py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md"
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