"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Minus,
  Archive,
  TrendingUp,
  CheckCircle2,
  X,
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal,
} from "lucide-react";
import {
  DEMO_MOVEMENTS,
  DEMO_PRODUCTS,
  DemoStockMovement,
  getInitials,
  getProductStatus,
  inferUnit,
} from "@/lib/demo-data";

interface ProductStock {
  id: string;
  name: string;
  sku?: string | null;
  stock: number;
  minStock: number;
  category?: { name: string } | null;
}

export default function StockManagementPage() {
  const [products, setProducts] = useState<ProductStock[]>([]);
  const [movements, setMovements] = useState<DemoStockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const [viewMode, setViewMode] = useState<"STOCK" | "HISTORY">("STOCK");
  const [statusTab, setStatusTab] = useState<"ALL" | "ACTION" | "SAFE">("ALL");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  // Modal Catat Mutasi Stok
  const [mutasiOpen, setMutasiOpen] = useState(false);
  const [mutasiProductId, setMutasiProductId] = useState("");
  const [mutasiType, setMutasiType] = useState<"IN" | "OUT" | "ADJUSTMENT">("IN");
  const [mutasiQty, setMutasiQty] = useState("1");
  const [mutasiReason, setMutasiReason] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  useEffect(() => {
    let active = true;
    async function fetchStock() {
      try {
        const res = await fetch("/api/stock");
        if (!res.ok) throw new Error("API error");
        const json = await res.json();
        if (!active) return;
        if (Array.isArray(json.products) && json.products.length > 0) {
          setProducts(json.products);
          setMovements(
            (json.movements || []).map(
              (m: {
                id: string;
                productId: string;
                type: string;
                quantity: number;
                reason?: string | null;
                createdAt: string;
                product?: { name: string } | null;
                user?: { name: string } | null;
              }) => ({
                id: m.id,
                productId: m.productId,
                productName: m.product?.name || "Produk",
                type: (m.type as "IN" | "OUT" | "ADJUSTMENT") || "ADJUSTMENT",
                quantity: m.quantity,
                reason: m.reason || "-",
                userName: m.user?.name || "Pemilik Toko",
                createdAt: m.createdAt,
              })
            )
          );
          setIsDemo(false);
        } else {
          setProducts(
            DEMO_PRODUCTS.map((p) => ({
              id: p.id,
              name: p.name,
              sku: p.sku,
              stock: p.stock,
              minStock: p.minStock,
              category: { name: p.categoryName },
            }))
          );
          setMovements(DEMO_MOVEMENTS);
          setIsDemo(true);
        }
      } catch {
        if (!active) return;
        setProducts(
          DEMO_PRODUCTS.map((p) => ({
            id: p.id,
            name: p.name,
            sku: p.sku,
            stock: p.stock,
            minStock: p.minStock,
            category: { name: p.categoryName },
          }))
        );
        setMovements(DEMO_MOVEMENTS);
        setIsDemo(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchStock();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const handleQuickAdjust = async (prod: ProductStock, delta: number) => {
    const nextStock = Math.max(0, prod.stock + delta);
    if (nextStock === prod.stock) return;

    if (isDemo) {
      setProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, stock: nextStock } : p))
      );
      setMovements((prev) => [
        {
          id: `mov-${Date.now()}`,
          productId: prod.id,
          productName: prod.name,
          type: delta > 0 ? "IN" : "OUT",
          quantity: Math.abs(delta),
          reason: delta > 0 ? "Penyesuaian cepat (+)" : "Penyesuaian cepat (-)",
          userName: "Syarif",
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      return;
    }

    setSavingId(prod.id);
    try {
      const res = await fetch("/api/stock", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: prod.id,
          newStock: nextStock,
          type: delta > 0 ? "IN" : "OUT",
          reason: delta > 0 ? "Penyesuaian cepat (+)" : "Penyesuaian cepat (-)",
        }),
      });
      if (res.ok) {
        setRefreshKey((k) => k + 1);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleSubmitMutasi = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = products.find((p) => p.id === mutasiProductId);
    const qtyNum = Number(mutasiQty);
    if (!target || Number.isNaN(qtyNum) || qtyNum < 0) return;

    let newStock = target.stock;
    if (mutasiType === "IN") newStock = target.stock + qtyNum;
    else if (mutasiType === "OUT") newStock = Math.max(0, target.stock - qtyNum);
    else newStock = qtyNum;

    const reasonText =
      mutasiReason.trim() ||
      (mutasiType === "IN"
        ? "Barang masuk"
        : mutasiType === "OUT"
        ? "Barang keluar"
        : "Stok opname");

    if (isDemo) {
      setProducts((prev) =>
        prev.map((p) => (p.id === target.id ? { ...p, stock: newStock } : p))
      );
      setMovements((prev) => [
        {
          id: `mov-${Date.now()}`,
          productId: target.id,
          productName: target.name,
          type: mutasiType,
          quantity: mutasiType === "ADJUSTMENT" ? Math.abs(newStock - target.stock) : qtyNum,
          reason: reasonText,
          userName: "Syarif",
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setMutasiOpen(false);
      setMutasiReason("");
      showToast(`Mutasi stok untuk "${target.name}" berhasil dicatat.`);
      return;
    }

    const res = await fetch("/api/stock", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: target.id,
        newStock,
        type: mutasiType,
        reason: reasonText,
      }),
    });

    if (res.ok) {
      setMutasiOpen(false);
      setMutasiReason("");
      showToast(`Mutasi stok "${target.name}" berhasil disimpan.`);
      setRefreshKey((k) => k + 1);
    } else {
      alert("Gagal menyimpan mutasi stok.");
    }
  };

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= p.minStock).length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    if (statusTab === "ACTION") return products.filter((p) => p.stock <= p.minStock);
    if (statusTab === "SAFE") return products.filter((p) => p.stock > p.minStock);
    return products;
  }, [products, statusTab]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.14em] text-[#16845B] uppercase mb-1">
            Inventori
          </p>
          <h1 className="text-[26px] font-extrabold tracking-tight text-[#182230] leading-tight">
            Manajemen Stok
          </h1>
          <p className="text-[13px] text-[#778397] mt-1">
            Pantau dan catat seluruh pergerakan persediaan barang.
            {isDemo && (
              <span className="ml-2 inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF3DF] text-[#B87316]">
                Mode Demo
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setMutasiProductId(products[0]?.id || "");
            setMutasiQty("1");
            setMutasiType("IN");
            setMutasiOpen(true);
          }}
          className="h-11 px-5 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-xs transition self-start sm:self-auto"
        >
          <Plus size={16} /> Catat mutasi stok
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
            {lowStockCount}
          </div>
          <p className="mt-1.5 text-xs font-semibold text-[#16845B]">
            Stok menipis & kritis
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Total Item Aktif
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EAF1FF] text-[#477CCE] flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-[#182230]">
            {products.length}
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#778397]">
            Diperbarui otomatis
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Mutasi Tercatat
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#F2EAFF] text-[#8C62CF] flex items-center justify-center">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-[#182230]">
            {movements.length}
          </div>
          <p className="mt-1.5 text-xs font-semibold text-[#16845B]">
            Riwayat masuk & keluar
          </p>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E8EDF3] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setViewMode("STOCK")}
              className={`text-sm font-bold pb-1 border-b-2 transition ${
                viewMode === "STOCK"
                  ? "border-[#16845B] text-[#182230]"
                  : "border-transparent text-[#778397] hover:text-[#182230]"
              }`}
            >
              Daftar Stok Barang
            </button>
            <button
              type="button"
              onClick={() => setViewMode("HISTORY")}
              className={`text-sm font-bold pb-1 border-b-2 transition ${
                viewMode === "HISTORY"
                  ? "border-[#16845B] text-[#182230]"
                  : "border-transparent text-[#778397] hover:text-[#182230]"
              }`}
            >
              Riwayat Mutasi ({movements.length})
            </button>
          </div>

          {viewMode === "STOCK" && (
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F6F8FB] border border-[#E8EDF3] self-start md:self-auto">
              {(
                [
                  { key: "ALL", label: "Semua" },
                  { key: "ACTION", label: "Perlu tindakan" },
                  { key: "SAFE", label: "Aman" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusTab(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    statusTab === tab.key
                      ? "bg-white text-[#182230] shadow-2xs"
                      : "text-[#778397] hover:text-[#182230]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {viewMode === "STOCK" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8EDF3] text-[11px] font-bold tracking-wider text-[#9AA4B2] uppercase">
                  <th className="px-6 py-3.5">Item / Produk</th>
                  <th className="px-6 py-3.5">Kategori</th>
                  <th className="px-6 py-3.5">Jumlah</th>
                  <th className="px-6 py-3.5">Min. Stok</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Penyesuaian Cepat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F3F7] text-[13px]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-[#778397]">
                      Memuat persediaan barang...
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-[#778397]">
                      Tidak ada data stok untuk filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((prod) => {
                    const status = getProductStatus(prod.stock, prod.minStock);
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
                        <td className="px-6 py-4 text-[#778397]">
                          {prod.minStock} {unit}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              status === "Aman"
                                ? "bg-[#E8F7EF] text-[#16845B]"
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
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={savingId === prod.id || prod.stock <= 0}
                              onClick={() => handleQuickAdjust(prod, -1)}
                              className="w-8 h-8 rounded-lg border border-[#E8EDF3] bg-white hover:bg-[#F6F8FB] flex items-center justify-center text-[#182230] disabled:opacity-40"
                              aria-label="Kurangi stok"
                            >
                              <Minus size={14} />
                            </button>
                            <button
                              type="button"
                              disabled={savingId === prod.id}
                              onClick={() => handleQuickAdjust(prod, 1)}
                              className="w-8 h-8 rounded-lg border border-[#E8EDF3] bg-white hover:bg-[#E8F7EF] hover:border-[#16845B] hover:text-[#16845B] flex items-center justify-center text-[#182230] disabled:opacity-40"
                              aria-label="Tambah stok"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8EDF3] text-[11px] font-bold tracking-wider text-[#9AA4B2] uppercase">
                  <th className="px-6 py-3.5">Produk</th>
                  <th className="px-6 py-3.5">Tipe</th>
                  <th className="px-6 py-3.5">Jumlah</th>
                  <th className="px-6 py-3.5">Keterangan</th>
                  <th className="px-6 py-3.5">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F3F7] text-[13px]">
                {movements.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-[#778397]">
                      Belum ada riwayat mutasi barang.
                    </td>
                  </tr>
                ) : (
                  movements.map((mov) => (
                    <tr key={mov.id} className="hover:bg-[#FAFBFD] transition">
                      <td className="px-6 py-4 font-bold text-[#182230]">
                        {mov.productName}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            mov.type === "IN"
                              ? "bg-[#E8F7EF] text-[#16845B]"
                              : mov.type === "OUT"
                              ? "bg-[#FEECEE] text-[#D6453D]"
                              : "bg-[#EAF1FF] text-[#477CCE]"
                          }`}
                        >
                          {mov.type === "IN" ? (
                            <ArrowDownLeft size={12} />
                          ) : mov.type === "OUT" ? (
                            <ArrowUpRight size={12} />
                          ) : (
                            <SlidersHorizontal size={12} />
                          )}
                          {mov.type === "IN"
                            ? "Masuk"
                            : mov.type === "OUT"
                            ? "Keluar"
                            : "Opname"}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-[#182230]">
                        {mov.type === "IN" ? "+" : mov.type === "OUT" ? "-" : ""}
                        {mov.quantity}
                      </td>
                      <td className="px-6 py-4 text-[#4B5563]">{mov.reason}</td>
                      <td className="px-6 py-4 text-xs text-[#778397]">
                        {new Date(mov.createdAt).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Catat Mutasi Stok */}
      {mutasiOpen && (
        <div className="fixed inset-0 z-50 bg-[#182230]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8EDF3]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3] mb-4">
              <h3 className="text-base font-bold text-[#182230]">Catat Mutasi Stok</h3>
              <button
                type="button"
                onClick={() => setMutasiOpen(false)}
                className="p-1 text-[#778397] hover:text-[#182230]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitMutasi} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#182230] mb-1">
                  Pilih Produk
                </label>
                <select
                  required
                  value={mutasiProductId}
                  onChange={(e) => setMutasiProductId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-white text-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Stok: {p.stock})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#182230] mb-1">
                  Jenis Mutasi
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { key: "IN", label: "Stok Masuk" },
                      { key: "OUT", label: "Stok Keluar" },
                      { key: "ADJUSTMENT", label: "Stok Opname" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setMutasiType(opt.key)}
                      className={`py-2 rounded-xl border text-xs font-bold transition ${
                        mutasiType === opt.key
                          ? "border-[#16845B] bg-[#E8F7EF] text-[#16845B]"
                          : "border-[#E8EDF3] text-[#637083]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#182230] mb-1">
                  {mutasiType === "ADJUSTMENT" ? "Jumlah Stok Fisik Baru" : "Jumlah"}
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={mutasiQty}
                  onChange={(e) => setMutasiQty(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#182230] mb-1">
                  Alasan / Catatan
                </label>
                <input
                  type="text"
                  value={mutasiReason}
                  onChange={(e) => setMutasiReason(e.target.value)}
                  placeholder="Contoh: Kiriman agen / hasil stok opname sore"
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setMutasiOpen(false)}
                  className="flex-1 h-10 rounded-xl border border-[#E8EDF3] text-xs font-bold text-[#637083]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 h-10 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold"
                >
                  Simpan Mutasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
