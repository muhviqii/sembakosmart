"use client";

import { useEffect, useState } from "react";

interface PrediksiItem {
  id: string;
  nama: string;
  kategori: string;
  stokSaatIni: number;
  rataRataHari: number;
  prediksi7Hari: number;
  saranRestock: number;
  statusUrgensi: string;
}

export default function PrediksiPage() {
  const [data, setData] = useState<PrediksiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      try {
        const res = await fetch("/api/prediksi");
        if (res.ok) {
          const result = await res.json();
          if (isMounted) setData(result);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [reloadToken]);

  const handleRefresh = () => {
    setLoading(true);
    setReloadToken((prev) => prev + 1);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">🧠 Prediksi Kebutuhan Stok (AI/ML)</h1>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="px-4 py-2 bg-white border rounded-lg shadow-sm hover:bg-gray-50"
        >
          {loading ? "Memproses..." : "🔄 Hitung Ulang"}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow border overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4">Produk</th>
              <th className="p-4">Kategori</th>
              <th className="p-4">Stok Saat Ini</th>
              <th className="p-4">Rata-rata/Hari</th>
              <th className="p-4">Prediksi 7 Hari</th>
              <th className="p-4">Saran Restock</th>
              <th className="p-4">Status Urgensi</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center p-8 text-gray-500">
                  {loading ? "Menghitung tren stok..." : "Belum ada data produk."}
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">{item.nama}</td>
                  <td className="p-4 text-gray-600">{item.kategori}</td>
                  <td className="p-4">{item.stokSaatIni}</td>
                  <td className="p-4">{item.rataRataHari} / hari</td>
                  <td className="p-4 font-semibold">{item.prediksi7Hari} unit</td>
                  <td className="p-4 font-bold text-blue-600">{item.saranRestock} unit</td>
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        item.statusUrgensi === "KRITIS"
                          ? "bg-red-100 text-red-700"
                          : item.statusUrgensi === "PERLU RESTOCK"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {item.statusUrgensi}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}