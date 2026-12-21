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
} from "lucide-react";
import {
  DEMO_PRODUCTS,
  DEMO_WEEKLY_TREND,
  formatRupiah,
  getInitials,
  getProductStatus,
  inferUnit,
} from "@/lib/demo-data";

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
  totalProducts: number;
  categoryCount: number;
  lowStockProducts: LowStockItem[];
  salesTrend: TrendPoint[];
  topProducts: TopProductItem[];
}

const DEMO_DASHBOARD: Record<PeriodKey, DashboardData> = {
  today: {
    totalSales: 2845000,
    transactionCount: 38,
    criticalStockCount: 2,
    totalProducts: 124,
    categoryCount: 6,
    lowStockProducts: DEMO_PRODUCTS.filter((p) => p.stock <= p.minStock).map((p) => ({
      id: p.id,
      name: p.name,
      stock: p.stock,
      minStock: p.minStock,
      category: { name: p.categoryName },
    })),
    salesTrend: DEMO_WEEKLY_TREND,
    topProducts: [
      { id: "demo-brs-001", name: "Beras Ramos Premium", category: "Beras", soldQty: 42, revenue: 630000, stock: 48, minStock: 10 },
      { id: "demo-myk-012", name: "Minyak Goreng Kita 1L", category: "Minyak", soldQty: 37, revenue: 647500, stock: 8, minStock: 10 },
      { id: "demo-gul-008", name: "Gula Pasir Gulaku", category: "Gula", soldQty: 31, revenue: 558000, stock: 5, minStock: 10 },
      { id: "demo-tlr-003", name: "Telur Ayam Negeri", category: "Protein", soldQty: 28, revenue: 812000, stock: 32, minStock: 10 },
    ],
  },
  "7d": {
    totalSales: 14820000,
    transactionCount: 214,
    criticalStockCount: 2,
    totalProducts: 124,
    categoryCount: 6,
    lowStockProducts: DEMO_PRODUCTS.filter((p) => p.stock <= p.minStock).map((p) => ({
      id: p.id,
      name: p.name,
      stock: p.stock,
      minStock: p.minStock,
      category: { name: p.categoryName },
    })),
    salesTrend: DEMO_WEEKLY_TREND,
    topProducts: [
      { id: "demo-brs-001", name: "Beras Ramos Premium", category: "Beras", soldQty: 210, revenue: 3150000, stock: 48, minStock: 10 },
      { id: "demo-myk-012", name: "Minyak Goreng Kita 1L", category: "Minyak", soldQty: 185, revenue: 3237500, stock: 8, minStock: 10 },
      { id: "demo-gul-008", name: "Gula Pasir Gulaku", category: "Gula", soldQty: 142, revenue: 2556000, stock: 5, minStock: 10 },
      { id: "demo-tlr-003", name: "Telur Ayam Negeri", category: "Protein", soldQty: 138, revenue: 4002000, stock: 32, minStock: 10 },
    ],
  },
  "30d": {
    totalSales: 58450000,
    transactionCount: 872,
    criticalStockCount: 2,
    totalProducts: 124,
    categoryCount: 6,
    lowStockProducts: DEMO_PRODUCTS.filter((p) => p.stock <= p.minStock).map((p) => ({
      id: p.id,
      name: p.name,
      stock: p.stock,
      minStock: p.minStock,
      category: { name: p.categoryName },
    })),
    salesTrend: DEMO_WEEKLY_TREND,
    topProducts: [
      { id: "demo-brs-001", name: "Beras Ramos Premium", category: "Beras", soldQty: 840, revenue: 12600000, stock: 48, minStock: 10 },
      { id: "demo-myk-012", name: "Minyak Goreng Kita 1L", category: "Minyak", soldQty: 720, revenue: 12600000, stock: 8, minStock: 10 },
      { id: "demo-gul-008", name: "Gula Pasir Gulaku", category: "Gula", soldQty: 615, revenue: 11070000, stock: 5, minStock: 10 },
      { id: "demo-tlr-003", name: "Telur Ayam Negeri", category: "Protein", soldQty: 540, revenue: 15660000, stock: 32, minStock: 10 },
    ],
  },
};

export default function DashboardPage() {
  const [period, setPeriod] = useState<PeriodKey>("today");
  const [data, setData] = useState<DashboardData>(DEMO_DASHBOARD.today);
  const [isDemo, setIsDemo] = useState(false);
  const [activeBarIndex, setActiveBarIndex] = useState<number>(1);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const res = await fetch(`/api/dashboard?period=${period}`);
        if (!res.ok) throw new Error("API unavailable");
        const json = await res.json();
        if (!active) return;

        // Jika database sudah punya produk, gunakan data live DB
        if (typeof json.totalProducts === "number" && json.totalProducts > 0) {
          setData({
            totalSales: json.totalSales || 0,
            transactionCount: json.transactionCount || 0,
            criticalStockCount: json.criticalStockCount || 0,
            totalProducts: json.totalProducts || 0,
            categoryCount: json.categoryCount || 0,
            lowStockProducts: json.lowStockProducts || [],
            salesTrend:
              Array.isArray(json.salesTrend) && json.salesTrend.length > 0
                ? json.salesTrend
                : DEMO_WEEKLY_TREND,
            topProducts: json.topProducts || [],
          });
          setIsDemo(false);
        } else {
          setData(DEMO_DASHBOARD[period]);
          setIsDemo(true);
        }
      } catch {
        if (!active) return;
        setData(DEMO_DASHBOARD[period]);
        setIsDemo(true);
      }
    }

    loadDashboard();
    return () => {
      active = false;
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

  const formatCompactJt = (val: number) => {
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
          <p className="text-[10px] font-extrabold tracking-[0.14em] text-[#16845B] uppercase mb-1.5">
            Ringkasan Toko
          </p>
          <h1 className="text-[26px] md:text-[28px] font-extrabold tracking-tight text-[#182230] leading-tight">
            Selamat pagi, Pak Syarif
          </h1>
          <p className="text-[13px] text-[#778397] mt-1">
            Berikut kondisi Toko Berkah Jaya hari ini.
            {isDemo && (
              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF3DF] text-[#B87316]">
                Data Demonstrasi
              </span>
            )}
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
            {formatRupiah(data.totalSales)}
          </div>
          <p className="mt-2 text-xs font-semibold text-[#16845B]">
            +12,5% dari periode sebelumnya
          </p>
        </div>

        {/* Transaksi */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between gap-3">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Transaksi
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EAF1FF] text-[#477CCE] flex items-center justify-center shrink-0">
              <Receipt size={18} />
            </div>
          </div>
          <div className="mt-3 text-[24px] font-extrabold tracking-tight text-[#182230]">
            {data.transactionCount}
          </div>
          <p className="mt-2 text-xs font-semibold text-[#16845B]">
            Tercatat di sistem POS
          </p>
        </div>

        {/* Stok Kritis */}
        <Link
          href="/manajemen-stok"
          className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs hover:border-[#ED695F]/50 transition block"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Stok Kritis
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#FEECEE] text-[#ED695F] flex items-center justify-center shrink-0">
              <Archive size={18} />
            </div>
          </div>
          <div className="mt-3 text-[24px] font-extrabold tracking-tight text-[#182230]">
            {data.criticalStockCount}
          </div>
          <p className="mt-2 text-xs font-semibold text-[#D6453D]">
            Perlu segera ditangani
          </p>
        </Link>

        {/* Produk Aktif */}
        <Link
          href="/produk"
          className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs hover:border-[#8C62CF]/50 transition block"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Produk Aktif
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#F2EAFF] text-[#8C62CF] flex items-center justify-center shrink-0">
              <Box size={18} />
            </div>
          </div>
          <div className="mt-3 text-[24px] font-extrabold tracking-tight text-[#182230]">
            {data.totalProducts}
          </div>
          <p className="mt-2 text-xs font-medium text-[#778397]">
            {data.categoryCount} kategori produk
          </p>
        </Link>
      </div>

      {/* Main Content Grid: Tren Penjualan (1.5fr) & Peringatan Stok (1fr) */}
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
              {formatCompactJt(weeklyTotal)}
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E8F7EF] text-[#16845B]">
              +9,8% minggu ini
            </span>
          </div>

          {/* Bar Chart */}
          <div className="mt-6">
            <div className="h-[190px] flex items-end justify-between gap-2 sm:gap-4 pt-4 pb-2 border-b border-[#E8EDF3]">
              {data.salesTrend.map((point, idx) => {
                const heightPct = Math.max(12, Math.round((point.amount / maxTrend) * 100));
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
                      {formatCompactJt(point.amount)}
                    </span>
                    <div className="w-full max-w-[30px] h-[135px] flex items-end">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-t-md transition-all ${
                          isSelected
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
                        isSelected
                          ? "bg-[#1D4ED8] text-white"
                          : "text-[#778397]"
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
              <p className="text-xs text-[#778397] mt-0.5">Produk perlu perhatian</p>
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
                Semua produk berada di atas batas minimum stok.
              </div>
            ) : (
              data.lowStockProducts.slice(0, 4).map((prod) => {
                const status = getProductStatus(prod.stock, prod.minStock);
                const isCritical = status === "Kritis";
                const unit = inferUnit(prod.name, prod.category?.name);
                return (
                  <Link
                    key={prod.id}
                    href="/pembelian"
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
              Berdasarkan jumlah penjualan pada periode terpilih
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
                  <td colSpan={5} className="px-6 py-8 text-center text-[#778397]">
                    Belum ada transaksi pada periode ini.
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
