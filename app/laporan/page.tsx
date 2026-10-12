"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Download,
  Filter,
  CheckCircle2,
  Receipt,
  Eye,
  X,
  Printer,
  TrendingUp,
  Banknote,
} from "lucide-react";

interface TransactionItem {
  name: string;
  qty: number;
  price: number;
}

interface Transaction {
  id: string;
  time: string;
  date: string;
  cashier: string;
  itemsCount: number;
  itemsDetail: TransactionItem[];
  total: number;
  method: "Tunai" | "QRIS" | "Debit";
  status: "Selesai" | "Dibatalkan";
}

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: "TRX-20261012-001",
    date: "2026-10-12",
    time: "14:32 WIB",
    cashier: "Admin",
    itemsCount: 3,
    itemsDetail: [
      { name: "Beras Pandan Wangi 5kg", qty: 1, price: 78000 },
      { name: "Mie Instant Indomie Goreng", qty: 2, price: 3500 },
    ],
    total: 85000,
    method: "Tunai",
    status: "Selesai",
  },
  {
    id: "TRX-20261012-002",
    date: "2026-10-12",
    time: "14:15 WIB",
    cashier: "Admin",
    itemsCount: 1,
    itemsDetail: [{ name: "Susu Kental Manis Frisian Flag", qty: 10, price: 12000 }],
    total: 120000,
    method: "QRIS",
    status: "Selesai",
  },
  {
    id: "TRX-20261012-003",
    date: "2026-10-12",
    time: "13:50 WIB",
    cashier: "Admin",
    itemsCount: 5,
    itemsDetail: [
      { name: "Minyak Goreng Kita 1L", qty: 2, price: 16500 },
      { name: "Gula Pasir Gulaku 1kg", qty: 2, price: 17500 },
      { name: "Telur Ayam Negeri 1kg", qty: 5, price: 28000 },
    ],
    total: 210000,
    method: "Tunai",
    status: "Selesai",
  },
  {
    id: "TRX-20261011-004",
    date: "2026-10-11",
    time: "18:20 WIB",
    cashier: "Kasir 1",
    itemsCount: 2,
    itemsDetail: [
      { name: "Tepung Terigu Segitiga Biru 1kg", qty: 2, price: 12500 },
      { name: "Kecap Manis Bango 520ml", qty: 1, price: 24000 },
    ],
    total: 49000,
    method: "Debit",
    status: "Selesai",
  },
];

export default function LaporanPage() {
  const [search, setSearch] = useState("");
  const [filterMethod, setFilterMethod] = useState("Semua");
  const [selectedTrx, setSelectedTrx] = useState<Transaction | null>(null);

  const filteredTransactions = useMemo(() => {
    return MOCK_TRANSACTIONS.filter((trx) => {
      const matchSearch =
        trx.id.toLowerCase().includes(search.toLowerCase()) ||
        trx.cashier.toLowerCase().includes(search.toLowerCase());
      const matchMethod = filterMethod === "Semua" || trx.method === filterMethod;
      return matchSearch && matchMethod;
    });
  }, [search, filterMethod]);

  const totalIncome = useMemo(
    () => filteredTransactions.reduce((acc, t) => acc + t.total, 0),
    [filteredTransactions]
  );

  // Fungsi Ekspor Laporan ke File CSV (Dapat dibuka di Microsoft Excel)
  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) return;

    const headers = ["No. Nota", "Tanggal", "Waktu", "Kasir", "Jumlah Item", "Total Bayar (Rp)", "Metode Pembayaran", "Status"];
    
    const rows = filteredTransactions.map((trx) => [
      trx.id,
      trx.date,
      trx.time,
      trx.cashier,
      trx.itemsCount,
      trx.total,
      trx.method,
      trx.status,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_Penjualan_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 pb-24 md:pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Laporan Transaksi</h1>
          <p className="text-slate-500 text-sm mt-1">
            Riwayat lengkap transaksi penjualan dan rincian struk pembayaran.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm shadow-md transition shrink-0"
        >
          <Download size={18} />
          Ekspor Laporan (CSV)
        </button>
      </div>

      {/* Ringkasan Laporan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs font-semibold">Total Pendapatan</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              Rp {totalIncome.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp size={22} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs font-semibold">Jumlah Transaksi</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              {filteredTransactions.length} Transaksi
            </p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Receipt size={22} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs font-semibold">Pembayaran Tunai</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              {filteredTransactions.filter((t) => t.method === "Tunai").length} Transaksi
            </p>
          </div>
          <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
            <Banknote size={22} />
          </div>
        </div>
      </div>

      {/* Pencarian & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Cari No. Nota atau Kasir..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <Filter size={16} className="text-slate-400 mr-1 shrink-0" />
          {["Semua", "Tunai", "QRIS", "Debit"].map((method) => (
            <button
              key={method}
              onClick={() => setFilterMethod(method)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                filterMethod === method
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {method}
            </button>
          ))}
        </div>
      </div>

      {/* Tabel Transaksi */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="p-4">No. Nota</th>
                <th className="p-4">Waktu</th>
                <th className="p-4">Kasir</th>
                <th className="p-4">Total Item</th>
                <th className="p-4 text-right">Total Bayar</th>
                <th className="p-4 text-center">Metode</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.map((trx) => (
                <tr key={trx.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-4 font-semibold text-slate-800">{trx.id}</td>
                  <td className="p-4 text-xs text-slate-500">{trx.date} • {trx.time}</td>
                  <td className="p-4 text-xs text-slate-700">{trx.cashier}</td>
                  <td className="p-4 text-xs">{trx.itemsCount} Jenis Item</td>
                  <td className="p-4 text-right font-bold text-slate-800">
                    Rp {trx.total.toLocaleString("id-ID")}
                  </td>
                  <td className="p-4 text-center">
                    <span className="px-2.5 py-1 bg-slate-100 rounded-md text-xs font-medium text-slate-600">
                      {trx.method}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
                      <CheckCircle2 size={12} /> {trx.status}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => setSelectedTrx(trx)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Lihat Detail Struk"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Struk */}
      {selectedTrx && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-800">Rincian Nota Transaksi</h3>
              <button
                onClick={() => setSelectedTrx(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs mb-4">
              <div className="flex justify-between text-slate-500">
                <span>No. Nota</span>
                <span className="font-bold text-slate-800">{selectedTrx.id}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Tanggal & Waktu</span>
                <span className="font-medium text-slate-700">{selectedTrx.date} {selectedTrx.time}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Kasir</span>
                <span className="font-medium text-slate-700">{selectedTrx.cashier}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Metode Pembayaran</span>
                <span className="font-bold uppercase text-blue-600">{selectedTrx.method}</span>
              </div>
            </div>

            <div className="border-t border-b border-slate-100 py-3 space-y-2 text-xs mb-4">
              <p className="font-bold text-slate-700 mb-1">Daftar Item:</p>
              {selectedTrx.itemsDetail.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-slate-600">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-[10px] text-slate-400">
                      {item.qty} x Rp {item.price.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <span className="font-semibold text-slate-800">
                    Rp {(item.qty * item.price).toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center font-bold text-sm text-slate-800 mb-6">
              <span>Total Bayar</span>
              <span className="text-blue-600">Rp {selectedTrx.total.toLocaleString("id-ID")}</span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => alert("Mencetak Struk...")}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5"
              >
                <Printer size={16} /> Cetak Struk
              </button>
              <button
                onClick={() => setSelectedTrx(null)}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}