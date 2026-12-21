"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Archive,
  TrendingUp,
  CheckCircle2,
  Trash2,
  X,
} from "lucide-react";
import {
  DEMO_PRODUCTS,
  formatRupiah,
  getInitials,
  inferUnit,
} from "@/lib/demo-data";

interface Product {
  id: string;
  name: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  category?: { name: string } | null;
}

interface RestockItem {
  productId: string;
  name: string;
  quantity: number;
  buyPrice: number;
  subtotal: number;
}

interface PurchaseRecord {
  id: string;
  totalAmount: number;
  createdAt: string;
  supplier?: { name: string } | null;
  items?: Array<{
    id: string;
    quantity: number;
    cost: number;
    product?: { name: string } | null;
  }>;
}

export default function PembelianPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [supplierName, setSupplierName] = useState("Agen Sembako Cikarang");
  const [cart, setCart] = useState<RestockItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState("");
  const [filterTab, setFilterTab] = useState<"ALL" | "PRIORITY" | "HISTORY">("ALL");
  const [refreshKey, setRefreshKey] = useState(0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  useEffect(() => {
    let active = true;
    async function fetchData() {
      try {
        const [resProd, resPurch] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/purchases"),
        ]);
        if (!resProd.ok) throw new Error("API error");
        const prodData = await resProd.json();
        const purchData = resPurch.ok ? await resPurch.json() : { purchases: [] };
        if (!active) return;

        if (Array.isArray(prodData) && prodData.length > 0) {
          setProducts(prodData);
          setPurchases(purchData.purchases || []);
          setIsDemo(false);
        } else {
          setProducts(
            DEMO_PRODUCTS.map((p) => ({
              id: p.id,
              name: p.name,
              buyPrice: p.buyPrice,
              sellPrice: p.sellPrice,
              stock: p.stock,
              minStock: p.minStock,
              category: { name: p.categoryName },
            }))
          );
          setIsDemo(true);
        }
      } catch {
        if (!active) return;
        setProducts(
          DEMO_PRODUCTS.map((p) => ({
            id: p.id,
            name: p.name,
            buyPrice: p.buyPrice,
            sellPrice: p.sellPrice,
            stock: p.stock,
            minStock: p.minStock,
            category: { name: p.categoryName },
          }))
        );
        setIsDemo(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const addProductToDraft = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    setCart((prev) => {
      const exists = prev.find((i) => i.productId === prod.id);
      if (exists) {
        return prev.map((i) =>
          i.productId === prod.id
            ? {
                ...i,
                quantity: i.quantity + 5,
                subtotal: (i.quantity + 5) * i.buyPrice,
              }
            : i
        );
      }
      const defaultQty = Math.max(5, prod.minStock * 2 - prod.stock);
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          quantity: defaultQty,
          buyPrice: prod.buyPrice,
          subtotal: defaultQty * prod.buyPrice,
        },
      ];
    });
    setSelectedProductId("");
  };

  const handleItemChange = (
    index: number,
    field: "quantity" | "buyPrice",
    value: number
  ) => {
    setCart((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const safeVal = Math.max(0, value);
        const next = { ...item, [field]: safeVal };
        next.subtotal = next.quantity * next.buyPrice;
        return next;
      })
    );
  };

  const totalAmount = useMemo(
    () => cart.reduce((sum, item) => sum + item.subtotal, 0),
    [cart]
  );

  const handleSubmitOrder = async () => {
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      if (isDemo) {
        setProducts((prev) =>
          prev.map((p) => {
            const added = cart.find((c) => c.productId === p.id);
            return added
              ? { ...p, stock: p.stock + added.quantity, buyPrice: added.buyPrice }
              : p;
          })
        );
        setPurchases((prev) => [
          {
            id: `po-${Date.now()}`,
            totalAmount,
            createdAt: new Date().toISOString(),
            supplier: { name: supplierName || "Supplier Umum" },
            items: cart.map((c, idx) => ({
              id: `item-${idx}`,
              quantity: c.quantity,
              cost: c.buyPrice,
              product: { name: c.name },
            })),
          },
          ...prev,
        ]);
        setCart([]);
        setOrderModalOpen(false);
        showToast("Pesanan restock disimpan & stok barang telah diperbarui (Mode Demo).");
        return;
      }

      const res = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierName: supplierName || "Supplier Umum",
          items: cart,
          totalAmount,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Gagal menyimpan pembelian.");
        return;
      }

      setCart([]);
      setOrderModalOpen(false);
      showToast("Restock barang berhasil disimpan & stok produk diperbarui.");
      setRefreshKey((k) => k + 1);
    } catch {
      alert("Terjadi kesalahan saat menyimpan pesanan.");
    } finally {
      setSubmitting(false);
    }
  };

  const priorityProducts = useMemo(
    () => products.filter((p) => p.stock <= p.minStock),
    [products]
  );

  const displayedProducts =
    filterTab === "PRIORITY" ? priorityProducts : products;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.14em] text-[#16845B] uppercase mb-1">
            Supplier
          </p>
          <h1 className="text-[26px] font-extrabold tracking-tight text-[#182230] leading-tight">
            Pembelian Supplier
          </h1>
          <p className="text-[13px] text-[#778397] mt-1">
            Kelola draft, pesanan, dan penerimaan barang.
            {isDemo && (
              <span className="ml-2 inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF3DF] text-[#B87316]">
                Mode Demo
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOrderModalOpen(true)}
          className="h-11 px-5 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-xs transition self-start sm:self-auto"
        >
          <Plus size={16} /> Buat pesanan
        </button>
      </div>

      {toast && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#E8F7EF] border border-[#16845B]/20 text-xs font-bold text-[#16845B]">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Perlu Tindakan
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#E8F7EF] text-[#16845B] flex items-center justify-center">
              <Archive size={18} />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-[#182230]">
            {priorityProducts.length}
          </div>
          <p className="mt-1.5 text-xs font-semibold text-[#16845B]">
            Produk di bawah batas minimum
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Dalam Draft
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EAF1FF] text-[#477CCE] flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-[#182230]">
            {cart.length}
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#778397]">
            Item siap dipesan ke supplier
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Selesai Tercatat
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#F2EAFF] text-[#8C62CF] flex items-center justify-center">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-[#182230]">
            {purchases.length}
          </div>
          <p className="mt-1.5 text-xs font-semibold text-[#16845B]">
            Nota pembelian tersimpan
          </p>
        </div>
      </div>

      {/* Daftar Prioritas & Riwayat */}
      <div className="bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E8EDF3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-bold text-[#182230]">
              {filterTab === "HISTORY" ? "Riwayat pembelian supplier" : "Daftar prioritas restock"}
            </h2>
            <p className="text-xs text-[#778397] mt-0.5">
              Klik &ldquo;Pesan restock&rdquo; untuk langsung menambahkan ke draft pembelian
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F6F8FB] border border-[#E8EDF3] self-start sm:self-auto">
            {(
              [
                { key: "ALL", label: "Semua" },
                { key: "PRIORITY", label: "Perlu tindakan" },
                { key: "HISTORY", label: "Riwayat" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterTab(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  filterTab === tab.key
                    ? "bg-white text-[#182230] shadow-2xs"
                    : "text-[#778397] hover:text-[#182230]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filterTab === "HISTORY" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8EDF3] text-[11px] font-bold tracking-wider text-[#9AA4B2] uppercase">
                  <th className="px-6 py-3.5">Supplier</th>
                  <th className="px-6 py-3.5">Jumlah Item</th>
                  <th className="px-6 py-3.5">Total Biaya</th>
                  <th className="px-6 py-3.5">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F3F7] text-[13px]">
                {purchases.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-[#778397]">
                      Belum ada riwayat pembelian supplier.
                    </td>
                  </tr>
                ) : (
                  purchases.map((po) => (
                    <tr key={po.id} className="hover:bg-[#FAFBFD]">
                      <td className="px-6 py-4 font-bold text-[#182230]">
                        {po.supplier?.name || "Supplier Umum"}
                      </td>
                      <td className="px-6 py-4 text-[#4B5563]">
                        {po.items?.length || 0} jenis produk
                      </td>
                      <td className="px-6 py-4 font-bold text-[#16845B]">
                        {formatRupiah(po.totalAmount)}
                      </td>
                      <td className="px-6 py-4 text-xs text-[#778397]">
                        {new Date(po.createdAt).toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8EDF3] text-[11px] font-bold tracking-wider text-[#9AA4B2] uppercase">
                  <th className="px-6 py-3.5">Item / Produk</th>
                  <th className="px-6 py-3.5">Kategori</th>
                  <th className="px-6 py-3.5">Stok Tersisa</th>
                  <th className="px-6 py-3.5">Harga Beli Terakhir</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F3F7] text-[13px]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-[#778397]">
                      Memuat daftar produk...
                    </td>
                  </tr>
                ) : displayedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-[#778397]">
                      Semua stok produk dalam kondisi aman.
                    </td>
                  </tr>
                ) : (
                  displayedProducts.map((prod) => {
                    const unit = inferUnit(prod.name, prod.category?.name);
                    return (
                      <tr key={prod.id} className="hover:bg-[#FAFBFD] transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-[#F1F5F9] text-[#475569] text-[11px] font-extrabold flex items-center justify-center shrink-0">
                              {getInitials(prod.name)}
                            </div>
                            <span className="font-bold text-[#182230]">{prod.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-[#778397]">
                          {prod.category?.name || "Umum"}
                        </td>
                        <td className="px-6 py-4 font-bold text-[#182230]">
                          {prod.stock} {unit}
                        </td>
                        <td className="px-6 py-4 text-[#4B5563]">
                          {formatRupiah(prod.buyPrice)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              addProductToDraft(prod.id);
                              setOrderModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#16845B] hover:underline"
                          >
                            + Pesan restock
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Buat Pesanan / Input Barang Masuk */}
      {orderModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#182230]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#E8EDF3] max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3]">
              <div>
                <h3 className="text-base font-bold text-[#182230]">
                  Buat Pesanan & Penerimaan Supplier
                </h3>
                <p className="text-xs text-[#778397]">
                  Tambahkan barang masuk untuk memperbarui stok otomatis
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOrderModalOpen(false)}
                className="p-1 text-[#778397] hover:text-[#182230]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#182230] mb-1">
                  Nama Supplier / Agen
                </label>
                <input
                  type="text"
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  placeholder="Contoh: Agen Sembako Cikarang"
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#182230] mb-1">
                  Tambah Produk ke Pesanan
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="flex-1 h-10 px-3 rounded-xl border border-[#E8EDF3] bg-white text-sm"
                  >
                    <option value="">-- Pilih produk --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (Stok: {p.stock})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!selectedProductId}
                    onClick={() => addProductToDraft(selectedProductId)}
                    className="h-10 px-3.5 rounded-xl bg-[#16845B] text-white text-xs font-bold disabled:opacity-40"
                  >
                    Tambah
                  </button>
                </div>
              </div>
            </div>

            <div className="border border-[#E8EDF3] rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-[#778397] uppercase border-b border-[#E8EDF3]">
                  <tr>
                    <th className="px-4 py-2.5">Produk</th>
                    <th className="px-4 py-2.5 text-center">Qty Masuk</th>
                    <th className="px-4 py-2.5 text-right">Harga Beli</th>
                    <th className="px-4 py-2.5 text-right">Subtotal</th>
                    <th className="px-4 py-2.5 text-center">Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F7]">
                  {cart.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-[#9AA4B2]">
                        Belum ada item di draft pesanan.
                      </td>
                    </tr>
                  ) : (
                    cart.map((item, idx) => (
                      <tr key={item.productId}>
                        <td className="px-4 py-3 font-bold text-[#182230]">{item.name}</td>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) =>
                              handleItemChange(idx, "quantity", Number(e.target.value))
                            }
                            className="w-16 h-8 text-center rounded-lg border border-[#E8EDF3]"
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <input
                            type="number"
                            min={0}
                            value={item.buyPrice}
                            onChange={(e) =>
                              handleItemChange(idx, "buyPrice", Number(e.target.value))
                            }
                            className="w-24 h-8 text-right px-2 rounded-lg border border-[#E8EDF3]"
                          />
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-[#182230]">
                          {formatRupiah(item.subtotal)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              setCart((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-[#ED695F] hover:opacity-75"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E8EDF3]">
              <div>
                <span className="text-xs text-[#778397]">Estimasi Total Pembelian</span>
                <p className="text-xl font-extrabold text-[#16845B]">
                  {formatRupiah(totalAmount)}
                </p>
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setOrderModalOpen(false)}
                  className="h-10 px-4 rounded-xl border border-[#E8EDF3] text-xs font-bold text-[#637083]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={submitting || cart.length === 0}
                  onClick={handleSubmitOrder}
                  className="h-10 px-5 rounded-xl bg-[#16845B] hover:bg-[#116E4B] disabled:opacity-40 text-white text-xs font-bold"
                >
                  {submitting ? "Menyimpan..." : "Simpan & Perbarui Stok"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
