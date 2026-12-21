"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Download,
  Archive,
  TrendingUp,
  CheckCircle2,
  ChevronRight,
  Printer,
  MessageCircle,
  X,
} from "lucide-react";
import { buildWhatsAppReceiptUrl, formatRupiah } from "@/lib/format";

interface SaleItemRecord {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface SaleRecord {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  paidAmount: number;
  changeAmount: number;
  paymentMethod: string;
  cashierName: string;
  createdAt: string;
  items: SaleItemRecord[];
}

export default function LaporanPage() {
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [methodFilter, setMethodFilter] = useState<"ALL" | "CASH" | "QRIS" | "DEBIT">("ALL");
  const [selectedSale, setSelectedSale] = useState<SaleRecord | null>(null);

  useEffect(() => {
    let active = true;
    async function loadReports() {
      try {
        const params = new URLSearchParams();
        if (startDate) params.set("startDate", startDate);
        if (endDate) params.set("endDate", endDate);
        const query = params.toString() ? `?${params.toString()}` : "";

        const res = await fetch(`/api/reports/sales${query}`, { cache: "no-store" });
        if (!res.ok) throw new Error("API error");
        const raw = await res.json();
        if (!active) return;

        if (Array.isArray(raw)) {
          const mapped: SaleRecord[] = raw.map(
            (s: {
              id: string;
              invoiceNumber: string;
              totalAmount: number;
              paidAmount: number;
              changeAmount: number;
              paymentMethod: string;
              createdAt: string;
              cashier?: { name: string } | null;
              items?: Array<{
                productId: string;
                quantity: number;
                price: number;
                subtotal: number;
                product?: { name: string } | null;
              }>;
            }) => ({
              id: s.id,
              invoiceNumber: s.invoiceNumber,
              totalAmount: Number(s.totalAmount || 0),
              paidAmount: Number(s.paidAmount || 0),
              changeAmount: Number(s.changeAmount || 0),
              paymentMethod: s.paymentMethod || "CASH",
              cashierName: s.cashier?.name || "Kasir",
              createdAt: s.createdAt,
              items: (s.items || []).map((i) => ({
                productId: i.productId,
                name: i.product?.name || "Produk",
                quantity: i.quantity,
                price: i.price,
                subtotal: i.subtotal,
              })),
            })
          );
          setSales(mapped);
        }
      } catch (err) {
        console.error("Gagal memuat laporan:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadReports();
    return () => {
      active = false;
    };
  }, [startDate, endDate]);

  const filteredSales = useMemo(() => {
    if (methodFilter === "ALL") return sales;
    return sales.filter((s) => s.paymentMethod.toUpperCase() === methodFilter);
  }, [sales, methodFilter]);

  const totalRevenue = useMemo(
    () => filteredSales.reduce((sum, s) => sum + s.totalAmount, 0),
    [filteredSales]
  );

  const totalUnitsSold = useMemo(
    () =>
      filteredSales.reduce(
        (sum, s) => sum + s.items.reduce((acc, item) => acc + item.quantity, 0),
        0
      ),
    [filteredSales]
  );

  const handleExportCSV = () => {
    if (filteredSales.length === 0) return;

    const headers = [
      "No. Nota",
      "Tanggal & Waktu",
      "Kasir",
      "Jumlah Item",
      "Total Bayar (Rp)",
      "Metode Pembayaran",
    ];
    const rows = filteredSales.map((s) => [
      s.invoiceNumber,
      new Date(s.createdAt).toLocaleString("id-ID"),
      s.cashierName,
      s.items.reduce((acc, i) => acc + i.quantity, 0),
      s.totalAmount,
      s.paymentMethod,
    ]);

    const csv =
      "\uFEFF" +
      [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Laporan_Penjualan_BerkahJaya_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.14em] text-[#16845B] uppercase mb-1">
            Analitik Toko
          </p>
          <h1 className="text-[26px] font-extrabold tracking-tight text-[#182230] leading-tight">
            Laporan Penjualan
          </h1>
          <p className="text-[13px] text-[#778397] mt-1">
            Tinjau performa penjualan nyata dari Kasir / POS dan unduh laporan CSV.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          disabled={filteredSales.length === 0}
          className="h-11 px-5 rounded-xl bg-[#16845B] hover:bg-[#116E4B] disabled:opacity-40 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-xs transition self-start sm:self-auto"
        >
          <Download size={16} /> Ekspor laporan
        </button>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Total Pendapatan
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#E8F7EF] text-[#16845B] flex items-center justify-center">
              <Archive size={18} />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-[#182230]">
            {loading ? "..." : formatRupiah(totalRevenue)}
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#778397]">
            Berdasarkan filter aktif
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Total Transaksi
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EAF1FF] text-[#477CCE] flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-[#182230]">
            {loading ? "..." : filteredSales.length}
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#778397]">
            Tersimpan di database
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Total Item Terjual
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#F2EAFF] text-[#8C62CF] flex items-center justify-center">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-[#182230]">
            {loading ? "..." : totalUnitsSold}
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#778397]">
            Unit terjual pada periode
          </p>
        </div>
      </div>

      {/* Ringkasan Transaksi */}
      <div className="bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E8EDF3] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-[15px] font-bold text-[#182230]">Ringkasan transaksi</h2>
            <p className="text-xs text-[#778397] mt-0.5">
              Filter berdasarkan rentang tanggal dan metode pembayaran
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-9 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-xs font-semibold text-[#182230]"
              aria-label="Tanggal mulai"
            />
            <span className="text-xs text-[#9AA4B2]">s/d</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-9 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-xs font-semibold text-[#182230]"
              aria-label="Tanggal akhir"
            />

            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F6F8FB] border border-[#E8EDF3]">
              {(
                [
                  { key: "ALL", label: "Semua" },
                  { key: "CASH", label: "Tunai" },
                  { key: "QRIS", label: "QRIS" },
                  { key: "DEBIT", label: "Debit" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setMethodFilter(tab.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                    methodFilter === tab.key
                      ? "bg-white text-[#182230] shadow-2xs"
                      : "text-[#778397]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EDF3] text-[11px] font-bold tracking-wider text-[#9AA4B2] uppercase">
                <th className="px-6 py-3.5">No. Nota</th>
                <th className="px-6 py-3.5">Kasir</th>
                <th className="px-6 py-3.5">Total Item</th>
                <th className="px-6 py-3.5">Total Bayar</th>
                <th className="px-6 py-3.5">Metode</th>
                <th className="px-6 py-3.5">Waktu</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F3F7] text-[13px]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-[#778397]">
                    Memuat laporan transaksi...
                  </td>
                </tr>
              ) : filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <p className="text-sm font-bold text-[#182230]">
                      Belum ada transaksi penjualan
                    </p>
                    <p className="text-xs text-[#778397] mt-1">
                      Transaksi yang diselesaikan di Kasir / POS akan otomatis muncul di sini.
                    </p>
                    <Link
                      href="/kasir"
                      className="mt-4 inline-flex h-9 px-4 rounded-xl bg-[#16845B] text-white text-xs font-bold items-center"
                    >
                      Buka Kasir / POS
                    </Link>
                  </td>
                </tr>
              ) : (
                filteredSales.map((trx) => (
                  <tr key={trx.id} className="hover:bg-[#FAFBFD] transition">
                    <td className="px-6 py-4 font-bold text-[#182230]">
                      {trx.invoiceNumber}
                    </td>
                    <td className="px-6 py-4 text-[#4B5563]">{trx.cashierName}</td>
                    <td className="px-6 py-4 text-[#4B5563]">
                      {trx.items.reduce((a, b) => a + b.quantity, 0)} item
                    </td>
                    <td className="px-6 py-4 font-bold text-[#182230]">
                      {formatRupiah(trx.totalAmount)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#475569] text-[11px] font-bold">
                        {trx.paymentMethod}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-[#778397]">
                      {new Date(trx.createdAt).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedSale(trx)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#16845B] hover:underline"
                      >
                        Lihat detail <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Struk */}
      {selectedSale && (
        <div className="fixed inset-0 z-50 bg-[#182230]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-[#E8EDF3] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3]">
              <div>
                <h3 className="text-base font-bold text-[#182230]">Rincian Nota</h3>
                <p className="text-xs text-[#778397]">{selectedSale.invoiceNumber}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSale(null)}
                className="p-1 text-[#778397] hover:text-[#182230]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#778397]">Kasir</span>
                <span className="font-bold text-[#182230]">{selectedSale.cashierName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#778397]">Metode</span>
                <span className="font-bold text-[#16845B]">{selectedSale.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#778397]">Waktu</span>
                <span className="text-[#182230]">
                  {new Date(selectedSale.createdAt).toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <div className="border-t border-b border-[#E8EDF3] py-3 space-y-2 text-xs">
              {selectedSale.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="flex justify-between">
                  <div>
                    <p className="font-semibold text-[#182230]">{item.name}</p>
                    <p className="text-[11px] text-[#778397]">
                      {item.quantity} x {formatRupiah(item.price)}
                    </p>
                  </div>
                  <span className="font-bold text-[#182230]">
                    {formatRupiah(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center font-extrabold text-sm">
              <span>Total Bayar</span>
              <span className="text-[#16845B]">{formatRupiah(selectedSale.totalAmount)}</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="h-10 rounded-xl border border-[#E8EDF3] text-xs font-bold text-[#182230] flex items-center justify-center gap-1"
              >
                <Printer size={14} /> Cetak
              </button>
              <a
                href={buildWhatsAppReceiptUrl({
                  invoiceNumber: selectedSale.invoiceNumber,
                  cashierName: selectedSale.cashierName,
                  paymentMethod: selectedSale.paymentMethod,
                  items: selectedSale.items,
                  totalAmount: selectedSale.totalAmount,
                  paidAmount: selectedSale.paidAmount,
                  changeAmount: selectedSale.changeAmount,
                  createdAt: new Date(selectedSale.createdAt).toLocaleString("id-ID"),
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 rounded-xl bg-[#25D366]/15 text-[#128C7E] text-xs font-bold flex items-center justify-center gap-1"
              >
                <MessageCircle size={14} /> WA
              </a>
              <button
                type="button"
                onClick={() => setSelectedSale(null)}
                className="h-10 rounded-xl bg-[#16845B] text-white text-xs font-bold"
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
