"use client";

import React from "react";
import Link from "next/link";
import {
  DollarSign,
  ShoppingBag,
  Package,
  AlertTriangle,
  TrendingUp,
  PlusCircle,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Bell,
  Clock,
  ChevronRight,
} from "lucide-react";

export default function DashboardPage() {
  // Ringkasan statistik utama toko
  const stats = [
    {
      title: "Penjualan Hari Ini",
      value: "Rp 1.450.000",
      change: "+12.5%",
      isPositive: true,
      icon: DollarSign,
      lightBg: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Transaksi",
      value: "28 Transaksi",
      change: "+8.2%",
      isPositive: true,
      icon: ShoppingBag,
      lightBg: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Total Item Produk",
      value: "142 Produk",
      change: "4 Kategori",
      isPositive: true,
      icon: Package,
      lightBg: "bg-violet-50 text-violet-600",
    },
    {
      title: "Stok Perlu Restock",
      value: "5 Produk",
      change: "Perlu Perhatian",
      isPositive: false,
      icon: AlertTriangle,
      lightBg: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 pb-24 md:pb-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard Toko Sembako</h1>
          <p className="text-slate-500 text-sm mt-1">
            Pantau ringkasan penjualan, pergerakan stok, dan rekomendasi restock barang.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Cari produk / transaksi..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>
          <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-100 transition relative">
            <Bell size={18} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full"></span>
          </button>
        </div>
      </div>

      {/* Grid Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-slate-500 text-xs font-medium">{item.title}</span>
                <div className={`p-2.5 rounded-xl ${item.lightBg}`}>
                  <Icon size={20} />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-800 mb-2">{item.value}</div>
              <div className="flex items-center gap-1 text-xs">
                {item.isPositive ? (
                  <span className="flex items-center text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">
                    <ArrowUpRight size={14} /> {item.change}
                  </span>
                ) : (
                  <span className="flex items-center text-amber-600 font-semibold bg-amber-50 px-1.5 py-0.5 rounded">
                    <ArrowDownRight size={14} /> {item.change}
                  </span>
                )}
                <span className="text-slate-400">vs hari kemarin</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Pintasan Aksi Cepat & Widget Stok Kritis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Tombol Pintasan Aksi Kasir */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-800">Aksi Cepat Kasir</h2>
              <p className="text-xs text-slate-500">Pintasan transaksi dan restock barang</p>
            </div>
            <span className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-medium flex items-center gap-1">
              <Clock size={12} /> Hari Ini
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <Link
              href="/kasir"
              className="flex flex-col items-center justify-center p-5 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-md hover:opacity-95 transition text-center group"
            >
              <div className="p-3 bg-white/20 rounded-xl mb-3 group-hover:scale-110 transition">
                <ShoppingBag size={24} />
              </div>
              <span className="font-semibold text-sm">Buka Kasir / POS</span>
              <span className="text-xs text-blue-100 mt-1">Transaksi penjualan</span>
            </Link>

            <Link
              href="/stok"
              className="flex flex-col items-center justify-center p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-md hover:opacity-95 transition text-center group"
            >
              <div className="p-3 bg-white/20 rounded-xl mb-3 group-hover:scale-110 transition">
                <PlusCircle size={24} />
              </div>
              <span className="font-semibold text-sm">Restock Barang</span>
              <span className="text-xs text-emerald-100 mt-1">Input barang masuk</span>
            </Link>

            <Link
              href="/laporan"
              className="flex flex-col items-center justify-center p-5 rounded-2xl bg-gradient-to-br from-violet-500 to-violet-600 text-white shadow-md hover:opacity-95 transition text-center group"
            >
              <div className="p-3 bg-white/20 rounded-xl mb-3 group-hover:scale-110 transition">
                <TrendingUp size={24} />
              </div>
              <span className="font-semibold text-sm">Laporan Sales</span>
              <span className="text-xs text-violet-100 mt-1">Analisis riwayat toko</span>
            </Link>
          </div>

          {/* Banner Peringatan Stok */}
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
                <AlertTriangle size={20} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800">5 Produk Menjelang Habis</p>
                <p className="text-xs text-slate-500">Minyak Goreng & Gula Pasir berada di bawah batas aman.</p>
              </div>
            </div>
            <Link href="/stok" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1 shrink-0">
              Cek Detail <ChevronRight size={14} />
            </Link>
          </div>
        </div>

        {/* Widget Stok Kritis */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800">Stok Kritis</h2>
            <Link href="/stok" className="text-xs text-blue-600 hover:underline font-medium">Lihat Semua</Link>
          </div>

          <div className="space-y-3">
            {[
              { name: "Minyak Goreng Kita 1L", category: "Minyak", stock: 3, unit: "Pouch", status: "Kritis" },
              { name: "Gula Pasir Gulaku 1kg", category: "Bahan Pokok", stock: 5, unit: "Kg", status: "Kritis" },
              { name: "Beras Pandan Wangi 5kg", category: "Beras", stock: 8, unit: "Karung", status: "Perlu Restock" },
              { name: "Telur Ayam Negeri", category: "Bahan Pokok", stock: 12, unit: "Kg", status: "Perlu Restock" },
            ].map((prod, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{prod.name}</p>
                  <p className="text-xs text-slate-400">{prod.category}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    prod.status === 'Kritis' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    Sisa {prod.stock} {prod.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabel Transaksi Terakhir */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800">Transaksi Terbaru</h2>
            <p className="text-xs text-slate-500">Daftar transaksi kasir yang baru saja diproses</p>
          </div>
          <Link href="/laporan" className="text-xs text-blue-600 font-medium hover:underline flex items-center gap-1">
            Lihat Laporan <ChevronRight size={14} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500">
              <tr>
                <th className="p-4">No. Nota</th>
                <th className="p-4">Waktu</th>
                <th className="p-4">Kasir</th>
                <th className="p-4">Total Item</th>
                <th className="p-4">Total Bayar</th>
                <th className="p-4">Metode</th>
                <th className="p-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { id: "TRX-20261012-001", time: "14:32 WIB", user: "Admin", items: "3 Jenis", total: "Rp 85.000", method: "Tunai", status: "Selesai" },
                { id: "TRX-20261012-002", time: "14:15 WIB", user: "Admin", items: "1 Jenis", total: "Rp 120.000", method: "QRIS", status: "Selesai" },
                { id: "TRX-20261012-003", time: "13:50 WIB", user: "Admin", items: "5 Jenis", total: "Rp 210.000", method: "Tunai", status: "Selesai" },
              ].map((trx, i) => (
                <tr key={i} className="hover:bg-slate-50/80 transition">
                  <td className="p-4 font-semibold text-slate-800">{trx.id}</td>
                  <td className="p-4 text-xs text-slate-500">{trx.time}</td>
                  <td className="p-4 text-xs text-slate-700">{trx.user}</td>
                  <td className="p-4 text-xs">{trx.items}</td>
                  <td className="p-4 font-bold text-slate-800">{trx.total}</td>
                  <td className="p-4 text-xs">
                    <span className="px-2 py-1 bg-slate-100 rounded-md text-slate-600 font-medium">{trx.method}</span>
                  </td>
                  <td className="p-4 text-center">
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
                      {trx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}