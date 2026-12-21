"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart2,
  Receipt,
  Archive,
  Box,
  ArrowRight,
  ChevronRight,
  ShoppingCart,
} from "lucide-react";
import {
  formatRupiah,
  getInitials,
  getProductStatus,
  inferUnit,
} from "@/lib/format";

type PeriodKey = "today" | "7d" | "30d";

interface LowStockItem {
  id: string;
  name: string;
  stock: number;
  minStock: number;
  category?: { name: string } | null;
}

interface TopProductItem {
  id: string;
  name: string;
  category: string;
  soldQty: number;
  revenue: number;
  stock: number;
  minStock: number;
}

interface TrendPoint {
  day: string;
  amount: number;
}

interface DashboardData {
  totalSales: number;
  transactionCount: number;
  criticalStockCount: number;
  lowStockCount: number;
  totalProducts: number;
  categoryCount: number;
  lowStockProducts: LowStockItem[];
  salesTrend: TrendPoint[];
  topProducts: TopProductItem[];
}

const EMPTY_TREND: TrendPoint[] = [
  { day: "Sen", amount: 0 },
  { day: "Sel", amount: 0 },
  { day: "Rab", amount: 0 },
  { day: "Kam", amount: 0 },
  { day: "Jum", amount: 0 },
  { day: "Sab", amount: 0 },
  { day: "Min", amount: 0 },
];

const EMPTY_DASHBOARD: DashboardData = {
  totalSales: 0,
  transactionCount: 0,
  criticalStockCount: 0,
  lowStockCount: 0,
  totalProducts: 0,
  categoryCount: 0,
  lowStockProducts: [],
  salesTrend: EMPTY_TREND,
  topProducts: [],
};

export default function DashboardPage() {
  const [period, setPeriod] = useState<PeriodKey>("today");
  const [data, setData] = useState<DashboardData>(EMPTY_DASHBOARD);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState("");
  const [activeBarIndex, setActiveBarIndex] = useState<number>(6);
  const [userName, setUserName] = useState("Pak Syarif");

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.user?.name) return;
        const raw = String(json.user.name);
        if (raw.toLowerCase().includes("syarif")) {
          setUserName("Pak Syarif");
        } else {
          setUserName(raw);
        }
      })
      .catch(() => {
        // keep fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const res = await fetch(`/api/dashboard?period=${period}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Database belum terhubung");
        const json = await res.json();
        if (!active) return;

        setData({
          totalSales: Number(json.totalSales || 0),
          transactionCount: Number(json.transactionCount || 0),
          criticalStockCount: Number(json.criticalStockCount || 0),
          lowStockCount: Number(json.lowStockCount || 0),
          totalProducts: Number(json.totalProducts || 0),
          categoryCount: Number(json.categoryCount || 0),
          lowStockProducts: Array.isArray(json.lowStockProducts)
            ? json.lowStockProducts
            : [],
          salesTrend:
            Array.isArray(json.salesTrend) && json.salesTrend.length > 0
              ? json.salesTrend
              : EMPTY_TREND,
          topProducts: Array.isArray(json.topProducts) ? json.topProducts : [],
        });
        setDbError("");
      } catch {
        if (!active) return;
        setData(EMPTY_DASHBOARD);
        setDbError(
          "Database PostgreSQL belum aktif. Jalankan 'npm run db:start' untuk menyambungkan data live."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    const interval = setInterval(() => {
      if (!document.hidden) {
        loadDashboard();
      }
    }, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [period]);

  const weeklyTotal = useMemo(
    () => data.salesTrend.reduce((sum, item) => sum + item.amount, 0),
    [data.salesTrend]
  );

  const maxTrend = useMemo(
    () => Math.max(1, ...data.salesTrend.map((d) => d.amount)),
    [data.salesTrend]
  );

  const formatCompact = (val: number) => {
    if (val >= 1_000_000) {
      return `Rp ${(val / 1_000_000).toFixed(2).replace(".", ",")} jt`;
    }
    return formatRupiah(val);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <p className="text-[10px] font-extrabold tracking-[0.14em] text-[#16845B] uppercase">
              Ringkasan Toko
            </p>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#E8F7EF] text-[#16845B] text-[10px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16845B] animate-pulse" />
              Sinkron otomatis · Multi-HP
            </span>
          </div>
          <h1 className="text-[26px] md:text-[28px] font-extrabold tracking-tight text-[#182230] leading-tight">
            Selamat datang, {userName}
          </h1>
          <p className="text-[13px] text-[#778397] mt-1">
            Berikut kondisi real-time Toko Sembako Berkah Jaya.
          </p>
        </div>

        {/* Period Switcher */}
        <div className="inline-flex items-center p-1 bg-white border border-[#E8EDF3] rounded-xl shadow-2xs self-start md:self-auto">
          {(
            [
              { key: "today", label: "Hari ini" },
              { key: "7d", label: "7 hari" },
              { key: "30d", label: "30 hari" },
            ] as { key: PeriodKey; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setPeriod(tab.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                period === tab.key
                  ? "bg-[#16845B] text-white shadow-xs"
                  : "text-[#778397] hover:text-[#182230]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {dbError && (
        <div className="px-4 py-3 rounded-xl bg-[#FEECEE] border border-[#ED695F]/30 text-xs font-semibold text-[#D6453D]">
          {dbError}
        </div>
      )}

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total Penjualan */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between gap-3">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Total Penjualan
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#E8F7EF] text-[#16845B] flex items-center justify-center shrink-0">
              <BarChart2 size={18} />
            </div>
          </div>
          <div className="mt-3 text-[24px] font-extrabold tracking-tight text-[#182230]">
            {loading ? "..." : formatRupiah(data.totalSales)}
          </div>
          <p className="mt-2 text-xs font-medium text-[#778397]">
            {data.transactionCount > 0
              ? `Dari ${data.transactionCount} transaksi tercatat`
              : "Belum ada transaksi"}
          </p>
        </div>

        {/* Transaksi */}
        <Link
          href="/kasir"
          className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs hover:border-[#477CCE]/50 transition block"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Transaksi
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EAF1FF] text-[#477CCE] flex items-center justify-center shrink-0">
              <Receipt size={18} />
            </div>
          </div>
          <div className="mt-3 text-[24px] font-extrabold tracking-tight text-[#182230]">
            {loading ? "..." : data.transactionCount}
          </div>
          <p className="mt-2 text-xs font-semibold text-[#16845B]">
            {data.transactionCount > 0
              ? "Tercatat di sistem POS"
              : "Siap mulai transaksi di Kasir →"}
          </p>
        </Link>

        {/* Stok Kritis / Perlu Restock */}
        <Link
          href="/pembelian"
          className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs hover:border-[#ED695F]/50 transition block"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Stok Kritis / Habis
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#FEECEE] text-[#ED695F] flex items-center justify-center shrink-0">
              <Archive size={18} />
            </div>
          </div>
          <div className="mt-3 text-[24px] font-extrabold tracking-tight text-[#182230]">
            {loading ? "..." : data.criticalStockCount}
          </div>
          <p
            className={`mt-2 text-xs font-semibold ${
              data.criticalStockCount > 0 ? "text-[#D6453D]" : "text-[#16845B]"
            }`}
          >
            {data.criticalStockCount > 0
              ? "Perlu input stok masuk / restock"
              : "Semua stok aman"}
          </p>
        </Link>

        {/* Produk Aktif */}
        <Link
          href="/produk"
          className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs hover:border-[#8C62CF]/50 transition block"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Produk Terdaftar
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#F2EAFF] text-[#8C62CF] flex items-center justify-center shrink-0">
              <Box size={18} />
            </div>
          </div>
          <div className="mt-3 text-[24px] font-extrabold tracking-tight text-[#182230]">
            {loading ? "..." : data.totalProducts}
          </div>
          <p className="mt-2 text-xs font-medium text-[#778397]">
            {data.categoryCount} kategori produk
          </p>
        </Link>
      </div>

      {/* Main Content Grid: Tren Penjualan & Peringatan Stok */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Tren Penjualan */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white p-6 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-[#182230]">Tren penjualan</h2>
              <p className="text-xs text-[#778397] mt-0.5">Performa 7 hari terakhir</p>
            </div>
            <Link
              href="/laporan"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#16845B] hover:underline shrink-0"
            >
              Lihat laporan <ArrowRight size={14} />
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-2xl font-extrabold tracking-tight text-[#182230]">
              {formatCompact(weeklyTotal)}
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E8F7EF] text-[#16845B]">
              {weeklyTotal > 0 ? "Total 7 hari terakhir" : "Menunggu transaksi pertama"}
            </span>
          </div>

          {/* Bar Chart */}
          <div className="mt-6">
            <div className="h-[190px] flex items-end justify-between gap-2 sm:gap-4 pt-4 pb-2 border-b border-[#E8EDF3]">
              {data.salesTrend.map((point, idx) => {
                const heightPct =
                  point.amount > 0
                    ? Math.max(12, Math.round((point.amount / maxTrend) * 100))
                    : 4;
                const isSelected = idx === activeBarIndex;
                return (
                  <button
                    key={`${point.day}-${idx}`}
                    type="button"
                    onClick={() => setActiveBarIndex(idx)}
                    className="flex-1 h-full flex flex-col items-center justify-end gap-2 group"
                    title={`${point.day}: ${formatRupiah(point.amount)}`}
                  >
                    <span className="text-[10px] font-semibold text-[#778397] opacity-0 group-hover:opacity-100 transition">
                      {formatCompact(point.amount)}
                    </span>
                    <div className="w-full max-w-[30px] h-[135px] flex items-end">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-t-md transition-all ${
                          point.amount === 0
                            ? "bg-[#E8EDF3]"
                            : isSelected
                            ? "bg-[#16845B]"
                            : "bg-[#239C6D]/80 group-hover:bg-[#16845B]"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between gap-2 sm:gap-4 mt-2.5">
              {data.salesTrend.map((point, idx) => {
                const isSelected = idx === activeBarIndex;
                return (
                  <div key={`${point.day}-lbl-${idx}`} className="flex-1 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                        isSelected ? "bg-[#16845B] text-white" : "text-[#778397]"
                      }`}
                    >
                      {point.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Peringatan Stok */}
        <div className="lg:col-span-5 xl:col-span-4 bg-white p-6 rounded-2xl border border-[#E8EDF3] shadow-2xs flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="text-[15px] font-bold text-[#182230]">Peringatan stok</h2>
              <p className="text-xs text-[#778397] mt-0.5">Produk perlu perhatian / restock</p>
            </div>
            <Link
              href="/manajemen-stok"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#16845B] hover:underline shrink-0"
            >
              Lihat semua <ArrowRight size={14} />
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {data.lowStockProducts.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#778397]">
                Tidak ada stok kritis saat ini.
              </div>
            ) : (
              data.lowStockProducts.slice(0, 4).map((prod) => {
                const status = getProductStatus(prod.stock, prod.minStock);
                const isCritical = status === "Kritis" || status === "Habis";
                const unit = inferUnit(prod.name, prod.category?.name);
                return (
                  <Link
                    key={prod.id}
                    href={`/pembelian?productId=${prod.id}`}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAFBFD] border border-[#EDF1F6] hover:border-[#16845B]/40 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          isCritical
                            ? "bg-[#FEECEE] text-[#D6453D]"
                            : "bg-[#FFF3DF] text-[#C27816]"
                        }`}
                      >
                        {getInitials(prod.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-[#182230] truncate">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-[#778397] mt-0.5">
                          Tersisa {prod.stock} {unit}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          isCritical
                            ? "bg-[#FEECEE] text-[#D6453D]"
                            : "bg-[#FFF3DF] text-[#C27816]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isCritical ? "bg-[#ED695F]" : "bg-[#D18B24]"
                          }`}
                        />
                        {status}
                      </span>
                      <ChevronRight size={14} className="text-[#9AA4B2]" />
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Produk Terlaris */}
      <div className="bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E8EDF3] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-bold text-[#182230]">Produk terlaris</h2>
            <p className="text-xs text-[#778397] mt-0.5">
              Berdasarkan transaksi penjualan tercatat pada periode terpilih
            </p>
          </div>
          <Link
            href="/produk"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#16845B] hover:underline shrink-0"
          >
            Lihat produk <ArrowRight size={14} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EDF3] text-[11px] font-bold tracking-wider text-[#9AA4B2] uppercase">
                <th className="px-6 py-3.5">Produk</th>
                <th className="px-6 py-3.5">Kategori</th>
                <th className="px-6 py-3.5">Terjual</th>
                <th className="px-6 py-3.5">Pendapatan</th>
                <th className="px-6 py-3.5">Stok</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F3F7] text-[13px]">
              {data.topProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center">
                    <p className="text-sm font-semibold text-[#182230]">
                      Belum ada transaksi penjualan pada periode ini
                    </p>
                    <p className="text-xs text-[#778397] mt-1">
                      Mulai input stok masuk di Pembelian Supplier atau langsung proses penjualan di Kasir / POS.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                      <Link
                        href="/pembelian"
                        className="h-9 px-4 rounded-xl border border-[#E8EDF3] bg-white hover:border-[#16845B] text-xs font-bold text-[#182230] inline-flex items-center gap-1.5"
                      >
                        <ShoppingCart size={14} /> Input Stok Masuk
                      </Link>
                      <Link
                        href="/kasir"
                        className="h-9 px-4 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-xs font-bold text-white inline-flex items-center gap-1.5"
                      >
                        <Receipt size={14} /> Buka Kasir / POS
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                data.topProducts.map((item, idx) => {
                  const status = getProductStatus(item.stock, item.minStock);
                  const unit = inferUnit(item.name, item.category);
                  return (
                    <tr key={item.id} className="hover:bg-[#FAFBFD] transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-lg bg-[#F1F5F9] text-[#64748B] text-xs font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="font-bold text-[#182230]">{item.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#778397]">{item.category}</td>
                      <td className="px-6 py-4 font-semibold text-[#182230]">
                        {item.soldQty} {unit}
                      </td>
                      <td className="px-6 py-4 font-bold text-[#182230]">
                        {formatRupiah(item.revenue)}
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
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
