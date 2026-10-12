"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  Warehouse,
  Search,
  AlertTriangle,
  Plus,
  Minus,
  Edit2,
  Check,
  X,
  RefreshCw,
  PackageCheck,
} from "lucide-react";
import Link from "next/link";

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  barcode?: string | null;
  stock: number;
  minStock?: number;
  sellPrice: number;
  category?: Category;
}

export default function StockManagementPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStock, setEditStock] = useState<number>(0);
  const [editMinStock, setEditMinStock] = useState<number>(0);
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchStockData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/stock");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error("Gagal mengambil data stok:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadInitial() {
      try {
        const res = await fetch("/api/stock");
        if (res.ok) {
          const data = await res.json();
          if (!ignore) {
            setProducts(data.products || []);
          }
        }
      } catch (err) {
        console.error("Gagal memuat data awal:", err);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadInitial();

    return () => {
      ignore = true;
    };
  }, []);

  const handleStartEdit = (product: Product) => {
    setEditingId(product.id);
    setEditStock(product.stock);
    setEditMinStock(product.minStock || 5);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveStock = async (productId: string) => {
    setSavingId(productId);
    try {
      const res = await fetch("/api/stock", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          newStock: Number(editStock),
          minStock: Number(editMinStock),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? data.product : p))
        );
        setEditingId(null);
      } else {
        alert("Gagal memperbarui stok");
      }
    } catch (err) {
      console.error("Error saving stock:", err);
      alert("Terjadi kesalahan saat menyimpan stok");
    } finally {
      setSavingId(null);
    }
  };

  const handleQuickAdjust = async (product: Product, delta: number) => {
    const updatedStock = Math.max(0, product.stock + delta);
    setSavingId(product.id);
    try {
      const res = await fetch("/api/stock", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          newStock: updatedStock,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? data.product : p))
        );
      }
    } catch (err) {
      console.error("Quick adjust error:", err);
    } finally {
      setSavingId(null);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      (product.barcode && product.barcode.includes(search));
    const isLow = product.stock <= (product.minStock || 5);

    if (filterLowStock) {
      return matchesSearch && isLow;
    }
    return matchesSearch;
  });

  const lowStockCount = products.filter(
    (p) => p.stock <= (p.minStock || 5)
  ).length;

  return (
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ marginBottom: "1.5rem" }}>
        <Link
          href="/"
          style={{
            textDecoration: "none",
            color: "#666",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            marginBottom: "0.5rem",
          }}
        >
          <ArrowLeft size={16} /> Kembali ke Dashboard
        </Link>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 style={{ margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Warehouse size={28} color="#2563eb" /> Manajemen Stok Barang
          </h1>
          <button
            onClick={fetchStockData}
            style={{
              padding: "0.5rem 1rem",
              border: "1px solid #ccc",
              borderRadius: "6px",
              background: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Segarkan Data
          </button>
        </div>
      </div>

      {/* Ringkasan Status Stok */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
        <div style={{ backgroundColor: "#fff", padding: "1.25rem", borderRadius: "8px", border: "1px solid #e5e7eb" }}>
          <div style={{ color: "#666", fontSize: "0.875rem", marginBottom: "0.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <PackageCheck size={18} color="#2563eb" /> Total Item Produk
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#111827" }}>
            {products.length} Produk
          </div>
        </div>

        <div
          onClick={() => setFilterLowStock(!filterLowStock)}
          style={{
            backgroundColor: filterLowStock ? "#fff7ed" : "#fff",
            padding: "1.25rem",
            borderRadius: "8px",
            border: filterLowStock ? "2px solid #f97316" : "1px solid #e5e7eb",
            cursor: "pointer",
          }}
        >
          <div style={{ color: "#c2410c", fontSize: "0.875rem", marginBottom: "0.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <AlertTriangle size={18} color="#f97316" /> Stok Menipis
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#ea580c" }}>
            {lowStockCount} Produk
          </div>
        </div>
      </div>

      {/* Bar Pencarian dan Filter */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "260px" }}>
          <input
            type="text"
            placeholder="Cari nama atau barcode produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "0.6rem 1rem 0.6rem 2.5rem",
              borderRadius: "6px",
              border: "1px solid #ccc",
              fontSize: "0.95rem",
            }}
          />
          <Search
            size={18}
            style={{
              position: "absolute",
              left: "0.8rem",
              top: "50%",
              transform: "translateY(-50%)",
              color: "#888",
            }}
          />
        </div>

        <button
          onClick={() => setFilterLowStock(!filterLowStock)}
          style={{
            padding: "0.6rem 1rem",
            borderRadius: "6px",
            border: "1px solid #ccc",
            backgroundColor: filterLowStock ? "#ffedd5" : "#fff",
            color: filterLowStock ? "#c2410c" : "#374151",
            fontWeight: filterLowStock ? "bold" : "normal",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
          }}
        >
          <AlertTriangle size={16} /> Filter Stok Menipis
        </button>
      </div>

      {/* Tabel Stok Produk */}
      <div style={{ border: "1px solid #e5e7eb", borderRadius: "8px", overflow: "hidden", backgroundColor: "#fff" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.95rem" }}>
          <thead>
            <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
              <th style={{ padding: "0.85rem 1rem" }}>Nama Produk</th>
              <th style={{ padding: "0.85rem 1rem" }}>Kategori</th>
              <th style={{ padding: "0.85rem 1rem", textAlign: "center" }}>Stok Saat Ini</th>
              <th style={{ padding: "0.85rem 1rem", textAlign: "center" }}>Min. Stok</th>
              <th style={{ padding: "0.85rem 1rem" }}>Status</th>
              <th style={{ padding: "0.85rem 1rem", textAlign: "center" }}>Penyesuaian Cepat</th>
              <th style={{ padding: "0.85rem 1rem", textAlign: "center" }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((p) => {
              const isEditing = editingId === p.id;
              const isLow = p.stock <= (p.minStock || 5);
              const isSaving = savingId === p.id;

              return (
                <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "0.85rem 1rem", fontWeight: "bold" }}>
                    <div>{p.name}</div>
                    {p.barcode && (
                      <span style={{ fontSize: "0.75rem", color: "#888", fontWeight: "normal" }}>
                        Kode: {p.barcode}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: "0.85rem 1rem", color: "#555" }}>
                    {p.category?.name || "Umum"}
                  </td>
                  <td style={{ padding: "0.85rem 1rem", textAlign: "center", fontWeight: "bold" }}>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editStock}
                        onChange={(e) => setEditStock(Number(e.target.value))}
                        style={{ width: "70px", padding: "0.2rem", textAlign: "center", borderRadius: "4px", border: "1px solid #2563eb" }}
                      />
                    ) : (
                      <span style={{ color: isLow ? "#dc2626" : "#111827" }}>{p.stock}</span>
                    )}
                  </td>
                  <td style={{ padding: "0.85rem 1rem", textAlign: "center", color: "#666" }}>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editMinStock}
                        onChange={(e) => setEditMinStock(Number(e.target.value))}
                        style={{ width: "60px", padding: "0.2rem", textAlign: "center", borderRadius: "4px", border: "1px solid #2563eb" }}
                      />
                    ) : (
                      p.minStock || 5
                    )}
                  </td>
                  <td style={{ padding: "0.85rem 1rem" }}>
                    <span
                      style={{
                        padding: "0.25rem 0.6rem",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: "bold",
                        backgroundColor: isLow ? "#fee2e2" : "#dcfce7",
                        color: isLow ? "#991b1b" : "#166534",
                      }}
                    >
                      {isLow ? "Stok Rendah" : "Aman"}
                    </span>
                  </td>
                  <td style={{ padding: "0.85rem 1rem", textAlign: "center" }}>
                    <div style={{ display: "flex", justifyContent: "center", gap: "0.3rem" }}>
                      <button
                        disabled={isSaving || p.stock <= 0}
                        onClick={() => handleQuickAdjust(p, -1)}
                        style={{ padding: "0.2rem 0.5rem", border: "1px solid #ccc", borderRadius: "4px", background: "#fff", cursor: "pointer" }}
                      >
                        <Minus size={14} />
                      </button>
                      <button
                        disabled={isSaving}
                        onClick={() => handleQuickAdjust(p, 1)}
                        style={{ padding: "0.2rem 0.5rem", border: "1px solid #ccc", borderRadius: "4px", background: "#fff", cursor: "pointer" }}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </td>
                  <td style={{ padding: "0.85rem 1rem", textAlign: "center" }}>
                    {isEditing ? (
                      <div style={{ display: "flex", justifyContent: "center", gap: "0.3rem" }}>
                        <button
                          onClick={() => handleSaveStock(p.id)}
                          disabled={isSaving}
                          style={{ padding: "0.3rem 0.6rem", backgroundColor: "#16a34a", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
                        >
                          <Check size={14} />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          style={{ padding: "0.3rem 0.6rem", backgroundColor: "#ef4444", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleStartEdit(p)}
                        style={{
                          padding: "0.35rem 0.75rem",
                          border: "1px solid #ccc",
                          borderRadius: "6px",
                          backgroundColor: "#fff",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                          fontSize: "0.85rem",
                        }}
                      >
                        <Edit2 size={14} /> Edit
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "3rem", color: "#888" }}>
                  {loading ? "Memuat data stok..." : "Tidak ada produk yang cocok."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}