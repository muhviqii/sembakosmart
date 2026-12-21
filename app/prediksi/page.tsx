"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Archive,
  TrendingUp,
  CheckCircle2,
  ChevronRight,
  X,
} from "lucide-react";
import {
  DEMO_PRODUCTS,
  getInitials,
  inferUnit,
} from "@/lib/demo-data";

interface PrediksiItem {
  id: string;
  nama: string;
  kategori: string;
  stokSaatIni: number;
  rataRataHari: number;
  prediksi7Hari: number;
  saranRestock: number;
  statusUrgensi: "KRITIS" | "PERLU RESTOCK" | "AMAN";
}

const DEMO_PREDIKSI: PrediksiItem[] = DEMO_PRODUCTS.map((p, idx) => {
  const avg = [5.2, 4.1, 3.8, 4.5, 2.9, 12.0][idx] || 3.0;
  const pred7 = Math.ceil(avg * 7);
  const safety = Math.ceil(avg * 3);
  const saran = Math.max(0, pred7 + safety - p.stock);
  const statusUrgensi: PrediksiItem["statusUrgensi"] =
    p.stock <= safety
      ? "KRITIS"
      : p.stock < pred7 + safety
      ? "PERLU RESTOCK"
      : "AMAN";

  return {
    id: p.id,
    nama: p.name,
    kategori: p.categoryName,
    stokSaatIni: p.stock,
    rataRataHari: avg,
    prediksi7Hari: pred7,
    saranRestock: saran,
    statusUrgensi,
  };
});

export default function PrediksiPage() {
  const [data, setData] = useState<PrediksiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [filterTab, setFilterTab] = useState<"ALL" | "ACTION" | "DONE">("ALL");
  const [selectedItem, setSelectedItem] = useState<PrediksiItem | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/prediksi");
        if (!res.ok) throw new Error("API error");
        const json = await res.json();
        if (!active) return;
        if (Array.isArray(json) && json.length > 0) {
          setData(json);
          setIsDemo(false);
        } else {
          setData(DEMO_PREDIKSI);
          setIsDemo(true);
        }
      } catch {
        if (!active) return;
        setData(DEMO_PREDIKSI);
        setIsDemo(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const perluTindakanCount = useMemo(
    () => data.filter((d) => d.statusUrgensi !== "AMAN").length,
    [data]
  );

  const amanCount = useMemo(
    () => data.filter((d) => d.statusUrgensi === "AMAN").length,
    [data]
  );

  const filteredData = useMemo(() => {
    if (filterTab === "ACTION") {
      return data.filter((d) => d.statusUrgensi !== "AMAN");
    }
    if (filterTab === "DONE") {
      return data.filter((d) => d.statusUrgensi === "AMAN");
    }
    return data;
  }, [data, filterTab]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.14em] text-[#16845B] uppercase mb-1">
            Rekomendasi Cerdas
          </p>
          <h1 className="text-[26px] font-extrabold tracking-tight text-[#182230] leading-tight">
            Prediksi Stok
          </h1>
          <p className="text-[13px] text-[#778397] mt-1">
            Prioritaskan restock berdasarkan tingkat risiko dan laju penjualan.
            {isDemo && (
              <span className="ml-2 inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF3DF] text-[#B87316]">
                Mode Demo
              </span>
            )}
          </p>
        </div>

        <Link
          href="/pembelian"
          className="h-11 px-5 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-xs transition self-start sm:self-auto"
        >
          <Plus size={16} /> Buat draft pembelian
        </Link>
      </div>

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
            {perluTindakanCount}
          </div>
          <p className="mt-1.5 text-xs font-semibold text-[#16845B]">
            Data terbaru hari ini
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Total Dipantau
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EAF1FF] text-[#477CCE] flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-[#182230]">
            {data.length}
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#778397]">
            Diperbarui otomatis
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#778397] uppercase">
              Stok Aman
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#F2EAFF] text-[#8C62CF] flex items-center justify-center">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-[#182230]">
            {amanCount}
          </div>
          <p className="mt-1.5 text-xs font-semibold text-[#16845B]">
            Memenuhi safety stock 3 hari
          </p>
        </div>
      </div>

      {/* Daftar Prioritas */}
      <div className="bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E8EDF3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-bold text-[#182230]">Daftar prioritas</h2>
            <p className="text-xs text-[#778397] mt-0.5">
              Terakhir diperbarui beberapa saat lalu
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F6F8FB] border border-[#E8EDF3] self-start sm:self-auto">
            {(
              [
                { key: "ALL", label: "Semua" },
                { key: "ACTION", label: "Perlu tindakan" },
                { key: "DONE", label: "Aman" },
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

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EDF3] text-[11px] font-bold tracking-wider text-[#9AA4B2] uppercase">
                <th className="px-6 py-3.5">Item / Produk</th>
                <th className="px-6 py-3.5">Kategori</th>
                <th className="px-6 py-3.5">Stok Saat Ini</th>
                <th className="px-6 py-3.5">Saran Restock</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F3F7] text-[13px]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#778397]">
                    Menghitung prediksi kebutuhan stok...
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#778397]">
                    Tidak ada item pada kategori filter ini.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => {
                  const unit = inferUnit(item.nama, item.kategori);
                  return (
                    <tr key={item.id} className="hover:bg-[#FAFBFD] transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#F1F5F9] text-[#475569] text-[11px] font-extrabold flex items-center justify-center shrink-0">
                            {getInitials(item.nama)}
                          </div>
                          <span className="font-bold text-[#182230]">{item.nama}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#778397]">{item.kategori}</td>
                      <td className="px-6 py-4 font-semibold text-[#182230]">
                        {item.stokSaatIni} {unit}
                      </td>
                      <td className="px-6 py-4 font-bold text-[#16845B]">
                        {item.saranRestock > 0
                          ? `+${item.saranRestock} ${unit}`
                          : "Belum perlu"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            item.statusUrgensi === "KRITIS"
                              ? "bg-[#FEECEE] text-[#D6453D]"
                              : item.statusUrgensi === "PERLU RESTOCK"
                              ? "bg-[#FFF3DF] text-[#C27816]"
                              : "bg-[#E8F7EF] text-[#16845B]"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.statusUrgensi === "KRITIS"
                                ? "bg-[#ED695F]"
                                : item.statusUrgensi === "PERLU RESTOCK"
                                ? "bg-[#D18B24]"
                                : "bg-[#16845B]"
                            }`}
                          />
                          {item.statusUrgensi === "KRITIS"
                            ? "Kritis"
                            : item.statusUrgensi === "PERLU RESTOCK"
                            ? "Menipis"
                            : "Aman"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#16845B] hover:underline"
                        >
                          Lihat detail <ChevronRight size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Prediksi */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-[#182230]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8EDF3] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3]">
              <div>
                <h3 className="text-base font-bold text-[#182230]">
                  {selectedItem.nama}
                </h3>
                <p className="text-xs text-[#778397]">
                  Analisis prediksi kebutuhan 7 hari ke depan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-1 text-[#778397] hover:text-[#182230]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3]">
                <span className="text-[#778397]">Stok Saat Ini</span>
                <p className="text-lg font-extrabold text-[#182230] mt-1">
                  {selectedItem.stokSaatIni} {inferUnit(selectedItem.nama, selectedItem.kategori)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3]">
                <span className="text-[#778397]">Rata-rata Terjual / Hari</span>
                <p className="text-lg font-extrabold text-[#182230] mt-1">
                  {selectedItem.rataRataHari} / hari
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3]">
                <span className="text-[#778397]">Kebutuhan 7 Hari</span>
                <p className="text-lg font-extrabold text-[#182230] mt-1">
                  {selectedItem.prediksi7Hari} {inferUnit(selectedItem.nama, selectedItem.kategori)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#E8F7EF] border border-[#16845B]/20">
                <span className="text-[#16845B] font-semibold">Saran Restock</span>
                <p className="text-lg font-extrabold text-[#16845B] mt-1">
                  {selectedItem.saranRestock} {inferUnit(selectedItem.nama, selectedItem.kategori)}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-[#778397] leading-relaxed">
              Rekomendasi dihitung dari histori penjualan 30 hari terakhir ditambah cadangan aman
              (safety stock) 3 hari. Keputusan pemesanan tetap berada di tangan pemilik toko.
            </p>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="flex-1 h-10 rounded-xl border border-[#E8EDF3] text-xs font-bold text-[#637083]"
              >
                Tutup
              </button>
              <Link
                href="/pembelian"
                className="flex-1 h-10 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold flex items-center justify-center"
              >
                Lanjut ke Pembelian
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
