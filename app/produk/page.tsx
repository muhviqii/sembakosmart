"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  barcode?: string | null;
  sku?: string | null;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  categoryId: string;
  category?: Category;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    barcode: "",
    sku: "",
    buyPrice: "",
    sellPrice: "",
    stock: "0",
    minStock: "5",
    categoryId: "",
  });

  // Fetch Data otomatis saat halaman dimuat atau refreshKey berubah
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const [resProducts, resCategories] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/categories"),
        ]);

        if (!isMounted) return;

        if (resProducts.ok) {
          const productsData = await resProducts.json();
          setProducts(productsData);
        }

        if (resCategories.ok) {
          const categoriesData = await resCategories.json();
          setCategories(categoriesData);
        }
      } catch (error) {
        console.error("Gagal memuat data:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // Handle Simpan Produk Baru
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.categoryId || !formData.buyPrice || !formData.sellPrice) {
      alert("Harap isi semua kolom wajib (Nama, Kategori, Harga Beli, Harga Jual)");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          barcode: formData.barcode || null,
          sku: formData.sku || null,
          buyPrice: parseFloat(formData.buyPrice),
          sellPrice: parseFloat(formData.sellPrice),
          stock: parseInt(formData.stock) || 0,
          minStock: parseInt(formData.minStock) || 5,
          categoryId: formData.categoryId,
        }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setFormData({
          name: "",
          barcode: "",
          sku: "",
          buyPrice: "",
          sellPrice: "",
          stock: "0",
          minStock: "5",
          categoryId: "",
        });
        setRefreshKey((prev) => prev + 1); // Mentrigger pengambilan data baru
      } else {
        const err = await res.json();
        alert(err.error || "Gagal menyimpan data produk.");
      }
    } catch (error) {
      console.error("Error submitting product:", error);
      alert("Terjadi kesalahan jaringan/server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <Link href="/" className="text-sm text-blue-600 hover:underline mb-1 inline-block">
            &larr; Kembali ke Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Kelola Data Produk</h1>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow transition"
        >
          + Tambah Produk
        </button>
      </div>

      {/* Tabel Produk */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Memuat data produk...</div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Belum ada produk. Klik tombol <strong>+ Tambah Produk</strong> di atas untuk menambahkan.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 text-sm border-b">
                <th className="p-4">Nama Produk</th>
                <th className="p-4">Kategori</th>
                <th className="p-4">Barcode / SKU</th>
                <th className="p-4 text-right">Harga Beli</th>
                <th className="p-4 text-right">Harga Jual</th>
                <th className="p-4 text-center">Stok</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="p-4 font-semibold text-gray-800">{product.name}</td>
                  <td className="p-4 text-gray-600">
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">
                      {product.category?.name || "Tanpa Kategori"}
                    </span>
                  </td>
                  <td className="p-4 text-gray-500 font-mono text-xs">
                    {product.barcode || product.sku || "-"}
                  </td>
                  <td className="p-4 text-right text-gray-600">
                    Rp {product.buyPrice?.toLocaleString("id-ID") ?? "0"}
                  </td>
                  <td className="p-4 text-right font-medium text-green-700">
                    Rp {product.sellPrice?.toLocaleString("id-ID") ?? "0"}
                  </td>
                  <td className="p-4 text-center">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-bold ${
                        product.stock <= product.minStock
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Form Tambah Produk */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Tambah Produk Baru</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Nama Produk *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Gula Merah 1kg"
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Kategori *</label>
                <select
                  required
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Pilih Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Barcode</label>
                  <input
                    type="text"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    placeholder="Opsional"
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Stok Awal</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Harga Beli (Rp) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.buyPrice}
                    onChange={(e) => setFormData({ ...formData, buyPrice: e.target.value })}
                    placeholder="10000"
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Harga Jual (Rp) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.sellPrice}
                    onChange={(e) => setFormData({ ...formData, sellPrice: e.target.value })}
                    placeholder="12000"
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}