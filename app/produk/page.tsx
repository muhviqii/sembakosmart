"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  formatRupiah,
  getInitials,
  getProductStatus,
  inferUnit,
} from "@/lib/demo-data";

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  sku?: string | null;
  barcode?: string | null;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  categoryId: string;
  category?: Category;
}

const ITEMS_PER_PAGE = 8;

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEMO_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    barcode: "",
    categoryId: "",
    buyPrice: "",
    sellPrice: "",
    stock: "0",
    minStock: "5",
  });
  const [refreshKey, setRefreshKey] = useState(0);

  // Read optional ?q= from global topbar search
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active || typeof window === "undefined") return;
      const q = new URLSearchParams(window.location.search).get("q");
      if (q) setSearch(q);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchData() {
      try {
        const [resProducts, resCategories] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/categories"),
        ]);

        if (!resProducts.ok) throw new Error("API error");

        const prodData = await resProducts.json();
        const catData = resCategories.ok ? await resCategories.json() : [];
        if (!active) return;

        if (Array.isArray(catData) && catData.length > 0) {
          setCategories(catData);
        }

        if (Array.isArray(prodData) && prodData.length > 0) {
          setProducts(prodData);
          setIsDemo(false);
        } else {
          setProducts(
            DEMO_PRODUCTS.map((p) => ({
              id: p.id,
              name: p.name,
              sku: p.sku,
              barcode: p.barcode,
              buyPrice: p.buyPrice,
              sellPrice: p.sellPrice,
              stock: p.stock,
              minStock: p.minStock,
              categoryId: p.categoryId,
              category: { id: p.categoryId, name: p.categoryName },
            }))
          );
          setIsDemo(true);
        }
      } catch {
        if (!active) return;
        setProducts(
          DEMO_PRODUCTS.map((p) => ({
            id: p.id,
            name: p.name,
            sku: p.sku,
            barcode: p.barcode,
            buyPrice: p.buyPrice,
            sellPrice: p.sellPrice,
            stock: p.stock,
            minStock: p.minStock,
            categoryId: p.categoryId,
            category: { id: p.categoryId, name: p.categoryName },
          }))
        );
        setIsDemo(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormError("");
    setFormData({
      name: "",
      sku: "",
      barcode: "",
      categoryId: categories[0]?.id || "",
      buyPrice: "",
      sellPrice: "",
      stock: "0",
      minStock: "5",
    });
    setModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setFormError("");
    setFormData({
      name: prod.name,
      sku: prod.sku || "",
      barcode: prod.barcode || "",
      categoryId: prod.categoryId,
      buyPrice: String(prod.buyPrice),
      sellPrice: String(prod.sellPrice),
      stock: String(prod.stock),
      minStock: String(prod.minStock),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!formData.name.trim() || !formData.categoryId) {
      setFormError("Nama produk dan kategori wajib diisi.");
      return;
    }

    const buyPrice = Number(formData.buyPrice);
    const sellPrice = Number(formData.sellPrice);
    if (Number.isNaN(buyPrice) || buyPrice < 0 || Number.isNaN(sellPrice) || sellPrice <= 0) {
      setFormError("Harga beli dan harga jual harus bernilai valid.");
      return;
    }

    setSubmitting(true);
    try {
      if (isDemo) {
        const cat = categories.find((c) => c.id === formData.categoryId);
        if (editingProduct) {
          setProducts((prev) =>
            prev.map((p) =>
              p.id === editingProduct.id
                ? {
                    ...p,
                    name: formData.name.trim(),
                    sku: formData.sku.trim() || null,
                    barcode: formData.barcode.trim() || null,
                    buyPrice,
                    sellPrice,
                    stock: Number(formData.stock) || 0,
                    minStock: Number(formData.minStock) || 5,
                    categoryId: formData.categoryId,
                    category: cat,
                  }
                : p
            )
          );
          showToast("Produk berhasil diperbarui (Mode Demo).");
        } else {
          const newProd: Product = {
            id: `demo-${Date.now()}`,
            name: formData.name.trim(),
            sku: formData.sku.trim() || `PRD-${Math.floor(100 + Math.random() * 900)}`,
            barcode: formData.barcode.trim() || null,
            buyPrice,
            sellPrice,
            stock: Number(formData.stock) || 0,
            minStock: Number(formData.minStock) || 5,
            categoryId: formData.categoryId,
            category: cat,
          };
          setProducts((prev) => [newProd, ...prev]);
          showToast("Produk baru berhasil ditambahkan (Mode Demo).");
        }
        setModalOpen(false);
        return;
      }

      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : "/api/products";
      const method = editingProduct ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          sku: formData.sku.trim() || null,
          barcode: formData.barcode.trim() || null,
          buyPrice,
          sellPrice,
          stock: Number(formData.stock) || 0,
          minStock: Number(formData.minStock) || 5,
          categoryId: formData.categoryId,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setFormError(err.error || "Gagal menyimpan data produk.");
        return;
      }

      setModalOpen(false);
      showToast(
        editingProduct
          ? "Data produk berhasil diperbarui."
          : "Produk baru berhasil disimpan ke database."
      );
      setRefreshKey((k) => k + 1);
    } catch {
      setFormError("Terjadi kesalahan jaringan/server.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (prod: Product) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus produk "${prod.name}"?`)) {
      return;
    }

    if (isDemo) {
      setProducts((prev) => prev.filter((p) => p.id !== prod.id));
      showToast(`Produk "${prod.name}" dihapus (Mode Demo).`);
      return;
    }

    try {
      const res = await fetch(`/api/products/${prod.id}`, { method: "DELETE" });
      if (res.ok) {
        showToast(`Produk "${prod.name}" berhasil dihapus.`);
        setRefreshKey((k) => k + 1);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Gagal menghapus produk.");
      }
    } catch {
      alert("Terjadi kesalahan saat menghapus produk.");
    }
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.sku || "").toLowerCase().includes(q) ||
        (p.barcode || "").toLowerCase().includes(q);
      const matchCategory =
        categoryFilter === "ALL" || p.categoryId === categoryFilter;
      const status = getProductStatus(p.stock, p.minStock);
      const matchStatus = statusFilter === "ALL" || status === statusFilter;
      return matchSearch && matchCategory && matchStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.14em] text-[#16845B] uppercase mb-1">
            Master Data
          </p>
          <h1 className="text-[26px] font-extrabold tracking-tight text-[#182230] leading-tight">
            Data Produk
          </h1>
          <p className="text-[13px] text-[#778397] mt-1">
            Kelola produk, harga, satuan, dan stok toko.
            {isDemo && (
              <span className="ml-2 inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF3DF] text-[#B87316]">
                Mode Demo
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="h-11 px-5 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-xs transition self-start sm:self-auto"
        >
          <Plus size={16} /> Tambah produk
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#E8F7EF] border border-[#16845B]/20 text-xs font-bold text-[#16845B]">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs overflow-hidden">
        {/* Filter Bar */}
        <div className="p-4 border-b border-[#E8EDF3] flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9AA4B2]"
            />
            <input
              type="text"
              placeholder="Cari produk atau SKU..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] text-[13px] text-[#182230] placeholder:text-[#9AA4B2] focus:bg-white focus:border-[#16845B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 px-3.5 rounded-xl bg-white border border-[#E8EDF3] text-xs font-semibold text-[#4B5563] focus:border-[#16845B] focus:outline-none"
            >
              <option value="ALL">Filter kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 px-3.5 rounded-xl bg-white border border-[#E8EDF3] text-xs font-semibold text-[#4B5563] focus:border-[#16845B] focus:outline-none"
            >
              <option value="ALL">Status stok</option>
              <option value="Aman">Aman</option>
              <option value="Menipis">Menipis</option>
              <option value="Kritis">Kritis</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EDF3] text-[11px] font-bold tracking-wider text-[#9AA4B2] uppercase">
                <th className="px-6 py-3.5">Produk</th>
                <th className="px-6 py-3.5">SKU</th>
                <th className="px-6 py-3.5">Kategori</th>
                <th className="px-6 py-3.5">Harga Jual</th>
                <th className="px-6 py-3.5">Stok</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F3F7] text-[13px]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-[#778397]">
                    Memuat data produk...
                  </td>
                </tr>
              ) : paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-[#778397]">
                    Tidak ada produk yang cocok dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((prod) => {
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
                      <td className="px-6 py-4 font-mono text-xs text-[#778397]">
                        {prod.sku || prod.barcode || "-"}
                      </td>
                      <td className="px-6 py-4 text-[#4B5563]">
                        {prod.category?.name || "Umum"}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-[#182230]">
                          {formatRupiah(prod.sellPrice)}
                        </span>
                        <span className="text-xs text-[#9AA4B2]"> / {unit}</span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-[#182230]">
                        {prod.stock} {unit}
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
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(prod)}
                            className="w-8 h-8 rounded-lg border border-[#E8EDF3] bg-white hover:border-[#16845B] hover:text-[#16845B] text-[#637083] flex items-center justify-center transition"
                            title="Edit produk"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(prod)}
                            className="w-8 h-8 rounded-lg border border-[#E8EDF3] bg-white hover:border-[#ED695F] hover:text-[#ED695F] text-[#637083] flex items-center justify-center transition"
                            title="Hapus produk"
                          >
                            <Trash2 size={14} />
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

        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-[#E8EDF3] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#778397]">
          <span>
            Menampilkan {paginatedProducts.length} dari {filteredProducts.length} produk
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 rounded-lg border border-[#E8EDF3] flex items-center justify-center hover:bg-[#F6F8FB] disabled:opacity-40"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition ${
                  safePage === p
                    ? "bg-[#16845B] text-white"
                    : "border border-[#E8EDF3] text-[#4B5563] hover:bg-[#F6F8FB]"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 rounded-lg border border-[#E8EDF3] flex items-center justify-center hover:bg-[#F6F8FB] disabled:opacity-40"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Tambah / Edit Produk */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#182230]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8EDF3]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3] mb-4">
              <h2 className="text-base font-bold text-[#182230]">
                {editingProduct ? "Edit Data Produk" : "Tambah Produk Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-[#778397] hover:text-[#182230]"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#FEECEE] text-xs font-semibold text-[#D6453D]">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#182230] mb-1">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Beras Ramos Premium"
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm focus:bg-white focus:border-[#16845B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#182230] mb-1">
                    Kategori *
                  </label>
                  <select
                    required
                    value={formData.categoryId}
                    onChange={(e) =>
                      setFormData({ ...formData, categoryId: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-white text-sm focus:border-[#16845B] focus:outline-none"
                  >
                    <option value="">Pilih kategori</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#182230] mb-1">
                    Kode SKU
                  </label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="BRS-001"
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm focus:bg-white focus:border-[#16845B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#182230] mb-1">
                    Harga Beli (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.buyPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, buyPrice: e.target.value })
                    }
                    placeholder="13500"
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm focus:bg-white focus:border-[#16845B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#182230] mb-1">
                    Harga Jual (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.sellPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, sellPrice: e.target.value })
                    }
                    placeholder="15000"
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm focus:bg-white focus:border-[#16845B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#182230] mb-1">
                    Stok Saat Ini
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm focus:bg-white focus:border-[#16845B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#182230] mb-1">
                    Batas Min. Stok
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formData.minStock}
                    onChange={(e) =>
                      setFormData({ ...formData, minStock: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm focus:bg-white focus:border-[#16845B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 h-10 rounded-xl border border-[#E8EDF3] text-xs font-bold text-[#637083] hover:bg-[#F6F8FB]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 h-10 rounded-xl bg-[#16845B] hover:bg-[#116E4B] disabled:opacity-50 text-white text-xs font-bold"
                >
                  {submitting ? "Menyimpan..." : "Simpan Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
