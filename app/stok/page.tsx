"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Package,
  AlertTriangle,
  Edit3,
  Trash2,
  Filter,
  XCircle,
  CheckCircle2,
  X,
  Save,
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  category: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  unit: string;
}

const INITIAL_PRODUCTS: Product[] = [
  { id: "P1", name: "Beras Pandan Wangi 5kg", category: "Beras", buyPrice: 72000, sellPrice: 78000, stock: 15, minStock: 5, unit: "Karung" },
  { id: "P2", name: "Minyak Goreng Kita 1L", category: "Minyak", buyPrice: 14500, sellPrice: 16500, stock: 3, minStock: 10, unit: "Pouch" },
  { id: "P3", name: "Gula Pasir Gulaku 1kg", category: "Bahan Pokok", buyPrice: 15500, sellPrice: 17500, stock: 5, minStock: 8, unit: "Kg" },
  { id: "P4", name: "Telur Ayam Negeri 1kg", category: "Bahan Pokok", buyPrice: 25000, sellPrice: 28000, stock: 12, minStock: 10, unit: "Kg" },
  { id: "P5", name: "Tepung Terigu Segitiga Biru 1kg", category: "Bahan Pokok", buyPrice: 10500, sellPrice: 12500, stock: 20, minStock: 5, unit: "Bungkus" },
  { id: "P6", name: "Kecap Manis Bango 520ml", category: "Bumbu", buyPrice: 20000, sellPrice: 24000, stock: 8, minStock: 5, unit: "Pouch" },
  { id: "P7", name: "Mie Instant Indomie Goreng", category: "Makanan", buyPrice: 2700, sellPrice: 3100, stock: 120, minStock: 20, unit: "Pcs" },
  { id: "P8", name: "Susu Kental Manis Frisian Flag", category: "Minuman", buyPrice: 10000, sellPrice: 12000, stock: 0, minStock: 10, unit: "Kaleng" },
];

const CATEGORIES = ["Semua", "Beras", "Minyak", "Bahan Pokok", "Bumbu", "Makanan", "Minuman"];

export default function StokPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState<"semua" | "kritis" | "habis">("semua");

  // State Modal Tambah / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    category: "Bahan Pokok",
    buyPrice: "",
    sellPrice: "",
    stock: "",
    minStock: "5",
    unit: "Pcs",
  });

  // Buka Modal Tambah Produk
  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({
      name: "",
      category: "Bahan Pokok",
      buyPrice: "",
      sellPrice: "",
      stock: "",
      minStock: "5",
      unit: "Pcs",
    });
    setIsModalOpen(true);
  };

  // Buka Modal Edit Produk
  const handleOpenEditModal = (prod: Product) => {
    setEditingId(prod.id);
    setFormData({
      name: prod.name,
      category: prod.category,
      buyPrice: prod.buyPrice.toString(),
      sellPrice: prod.sellPrice.toString(),
      stock: prod.stock.toString(),
      minStock: prod.minStock.toString(),
      unit: prod.unit,
    });
    setIsModalOpen(true);
  };

  // Simpan Produk (Tambah atau Edit)
  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingId) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: formData.name,
                category: formData.category,
                buyPrice: parseFloat(formData.buyPrice) || 0,
                sellPrice: parseFloat(formData.sellPrice) || 0,
                stock: parseInt(formData.stock, 10) || 0,
                minStock: parseInt(formData.minStock, 10) || 0,
                unit: formData.unit,
              }
            : item
        )
      );
    } else {
      const newProduct: Product = {
        id: `P${products.length + 1}`,
        name: formData.name,
        category: formData.category,
        buyPrice: parseFloat(formData.buyPrice) || 0,
        sellPrice: parseFloat(formData.sellPrice) || 0,
        stock: parseInt(formData.stock, 10) || 0,
        minStock: parseInt(formData.minStock, 10) || 0,
        unit: formData.unit,
      };
      setProducts((prev) => [newProduct, ...prev]);
    }

    setIsModalOpen(false);
  };

  // Hapus Produk
  const handleDeleteProduct = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus produk ini?")) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  // Filter Logic
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchesSearch =
        prod.name.toLowerCase().includes(search.toLowerCase()) ||
        prod.id.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === "Semua" || prod.category === selectedCategory;

      let matchesStatus = true;
      if (filterStatus === "kritis") {
        matchesStatus = prod.stock > 0 && prod.stock <= prod.minStock;
      } else if (filterStatus === "habis") {
        matchesStatus = prod.stock === 0;
      }

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, selectedCategory, filterStatus]);

  // Ringkasan Statistik Stok
  const totalItems = products.length;
  const lowStockItems = products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
  const emptyStockItems = products.filter((p) => p.stock === 0).length;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 pb-24 md:pb-8">
      {/* Header Utama */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Manajemen Stok & Produk</h1>
          <p className="text-slate-500 text-sm mt-1">
            Kelola inventaris toko, atur harga beli/jual, dan pantau batas minimum stok barang.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm shadow-md transition shrink-0"
        >
          <Plus size={18} />
          Tambah Produk Baru
        </button>
      </div>

      {/* Kartu Ringkasan Stok */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs font-semibold">Total Jenis Produk</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{totalItems} Item</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Package size={22} />
          </div>
        </div>

        <div
          onClick={() => setFilterStatus(filterStatus === "kritis" ? "semua" : "kritis")}
          className={`p-5 rounded-2xl border shadow-sm flex items-center justify-between cursor-pointer transition ${
            filterStatus === "kritis"
              ? "bg-amber-50/80 border-amber-300"
              : "bg-white border-slate-100 hover:border-amber-200"
          }`}
        >
          <div>
            <p className="text-slate-500 text-xs font-semibold">Stok Menjelang Habis</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{lowStockItems} Produk</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <AlertTriangle size={22} />
          </div>
        </div>

        <div
          onClick={() => setFilterStatus(filterStatus === "habis" ? "semua" : "habis")}
          className={`p-5 rounded-2xl border shadow-sm flex items-center justify-between cursor-pointer transition ${
            filterStatus === "habis"
              ? "bg-rose-50/80 border-rose-300"
              : "bg-white border-slate-100 hover:border-rose-200"
          }`}
        >
          <div>
            <p className="text-slate-500 text-xs font-semibold">Stok Habis</p>
            <p className="text-2xl font-bold text-rose-600 mt-1">{emptyStockItems} Produk</p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <XCircle size={22} />
          </div>
        </div>
      </div>

      {/* Bar Pencarian & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Cari kode atau nama produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
          />
        </div>

        {/* Filter Kategori */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          <Filter size={16} className="text-slate-400 mr-1 shrink-0" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tabel Inventaris Produk */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="p-4">Kode</th>
                <th className="p-4">Nama Produk</th>
                <th className="p-4">Kategori</th>
                <th className="p-4 text-right">Harga Beli</th>
                <th className="p-4 text-right">Harga Jual</th>
                <th className="p-4 text-center">Jumlah Stok</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    Tidak ada produk yang sesuai dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod) => {
                  const isCritical = prod.stock > 0 && prod.stock <= prod.minStock;
                  const isEmpty = prod.stock === 0;

                  return (
                    <tr key={prod.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-4 font-mono text-xs font-semibold text-slate-500">{prod.id}</td>
                      <td className="p-4 font-bold text-slate-800">{prod.name}</td>
                      <td className="p-4 text-xs text-slate-500">
                        <span className="bg-slate-100 px-2.5 py-1 rounded-md">{prod.category}</span>
                      </td>
                      <td className="p-4 text-right text-slate-500">
                        Rp {prod.buyPrice.toLocaleString("id-ID")}
                      </td>
                      <td className="p-4 text-right font-semibold text-blue-600">
                        Rp {prod.sellPrice.toLocaleString("id-ID")}
                      </td>
                      <td className="p-4 text-center font-bold text-slate-800">
                        {prod.stock} <span className="text-xs font-normal text-slate-400">{prod.unit}</span>
                      </td>
                      <td className="p-4 text-center">
                        {isEmpty ? (
                          <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                            <XCircle size={12} /> Habis
                          </span>
                        ) : isCritical ? (
                          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                            <AlertTriangle size={12} /> Menjelang Habis
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                            <CheckCircle2 size={12} /> Aman
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEditModal(prod)}
                            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition"
                            title="Edit Produk"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                            title="Hapus Produk"
                          >
                            <Trash2 size={16} />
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
      </div>

      {/* MODAL TAMBAH / EDIT PRODUK */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-bold text-slate-800">
                {editingId ? "Edit Produk" : "Tambah Produk Baru"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitProduct} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Nama Produk</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Minyak Goreng Bimoli 2L"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Kategori</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    {CATEGORIES.filter((c) => c !== "Semua").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Satuan</label>
                  <input
                    type="text"
                    required
                    placeholder="Pcs, Kg, Karung, dll"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Harga Beli (Rp)</label>
                  <input
                    type="number"
                    required
                    placeholder="0"
                    value={formData.buyPrice}
                    onChange={(e) => setFormData({ ...formData, buyPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Harga Jual (Rp)</label>
                  <input
                    type="number"
                    required
                    placeholder="0"
                    value={formData.sellPrice}
                    onChange={(e) => setFormData({ ...formData, sellPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Jumlah Stok</label>
                  <input
                    type="number"
                    required
                    placeholder="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Stok Minimum</label>
                  <input
                    type="number"
                    required
                    placeholder="5"
                    value={formData.minStock}
                    onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
                >
                  <Save size={16} />
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}