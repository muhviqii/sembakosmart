"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
}

interface RestockItem {
  productId: string;
  name: string;
  quantity: number;
  buyPrice: number;
  subtotal: number;
}

export default function RestockPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [supplierName, setSupplierName] = useState<string>("");
  const [cart, setCart] = useState<RestockItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  // Fetch data produk di dalam useEffect untuk menghindari peringatan React Compiler
  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      try {
        const res = await fetch("/api/products");
        if (!isMounted) return;

        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        }
      } catch (error) {
        console.error("Gagal memuat produk:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // Tambah produk terpilih ke daftar restock
  const handleAddProduct = () => {
    if (!selectedProductId) return;

    const targetProduct = products.find((p) => p.id === selectedProductId);
    if (!targetProduct) return;

    const existingIndex = cart.findIndex((item) => item.productId === targetProduct.id);
    if (existingIndex > -1) {
      const updatedCart = [...cart];
      updatedCart[existingIndex].quantity += 1;
      updatedCart[existingIndex].subtotal =
        updatedCart[existingIndex].quantity * updatedCart[existingIndex].buyPrice;
      setCart(updatedCart);
    } else {
      setCart([
        ...cart,
        {
          productId: targetProduct.id,
          name: targetProduct.name,
          quantity: 1,
          buyPrice: targetProduct.buyPrice,
          subtotal: targetProduct.buyPrice,
        },
      ]);
    }

    setSelectedProductId("");
  };

  // Ubah jumlah atau harga beli barang di tabel
  const handleItemChange = (index: number, field: "quantity" | "buyPrice", value: number) => {
    const updatedCart = [...cart];
    const item = updatedCart[index];
    item[field] = value < 0 ? 0 : value;
    item.subtotal = item.quantity * item.buyPrice;
    setCart(updatedCart);
  };

  // Hapus barang dari daftar
  const handleRemoveItem = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.subtotal, 0);

  // Simpan transaksi restock ke database
  const handleSubmit = async () => {
    if (cart.length === 0) {
      alert("Harap pilih minimal 1 produk untuk di-restock.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierName: supplierName || "Supplier Umum",
          items: cart,
          totalAmount,
        }),
      });

      if (res.ok) {
        alert("Restock barang berhasil disimpan dan stok produk telah diperbarui!");
        setCart([]);
        setSupplierName("");
        setRefreshKey((prev) => prev + 1);
      } else {
        const err = await res.json();
        alert(err.error || "Gagal menyimpan transaksi restock.");
      }
    } catch (error) {
      console.error("Error restock:", error);
      alert("Terjadi kesalahan sistem saat menyimpan restock.");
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
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            🚚 Pembelian & Restock Barang
          </h1>
        </div>
        <button
          onClick={() => setRefreshKey((prev) => prev + 1)}
          className="bg-white border text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
        >
          🔄 Segarkan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri: Input & Tabel Restock */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-5 rounded-xl shadow">
            <h2 className="text-base font-bold text-gray-800 mb-3">Input Barang Masuk</h2>
            <div className="flex gap-3">
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                disabled={loading}
                className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">
                  {loading ? "-- Memuat Produk... --" : "-- Pilih Produk yang Akan Di-restock --"}
                </option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Stok Saat Ini: {p.stock})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddProduct}
                disabled={!selectedProductId}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
              >
                + Tambah
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow overflow-hidden p-5">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b text-gray-600">
                  <th className="pb-3">Nama Produk</th>
                  <th className="pb-3 text-center w-28">Jumlah Masuk</th>
                  <th className="pb-3 text-right w-36">Harga Beli (Rp)</th>
                  <th className="pb-3 text-right">Subtotal</th>
                  <th className="pb-3 text-center w-16">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-400">
                      Belum ada barang dipilih. Pilih produk di atas untuk menambah restock.
                    </td>
                  </tr>
                ) : (
                  cart.map((item, index) => (
                    <tr key={item.productId}>
                      <td className="py-3 font-medium text-gray-800">{item.name}</td>
                      <td className="py-3 text-center">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            handleItemChange(index, "quantity", parseInt(e.target.value) || 0)
                          }
                          className="w-20 border text-center rounded px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="py-3 text-right">
                        <input
                          type="number"
                          min="0"
                          value={item.buyPrice}
                          onChange={(e) =>
                            handleItemChange(index, "buyPrice", parseFloat(e.target.value) || 0)
                          }
                          className="w-28 border text-right rounded px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="py-3 text-right font-semibold text-gray-800">
                        Rp {item.subtotal.toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 text-center">
                        <button
                          onClick={() => handleRemoveItem(index)}
                          className="text-red-500 hover:text-red-700 font-bold"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Kolom Kanan: Ringkasan Nota Restock */}
        <div className="bg-white p-5 rounded-xl shadow h-fit space-y-4">
          <h2 className="text-base font-bold text-gray-800 border-b pb-2 flex items-center gap-2">
            💵 Ringkasan Nota Masuk
          </h2>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Nama Supplier / Vendor:
            </label>
            <input
              type="text"
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              placeholder="Contoh: PT Distribusi Sembako"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="border-t border-dashed pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Total Jenis Barang:</span>
              <span className="font-semibold text-gray-800">{cart.length} Produk</span>
            </div>
            <div className="flex justify-between text-base font-bold text-gray-800">
              <span>Total Pengeluaran:</span>
              <span className="text-blue-600">Rp {totalAmount.toLocaleString("id-ID")}</span>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting || cart.length === 0}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold shadow disabled:opacity-50 transition"
          >
            {submitting ? "Memproses..." : "Simpan Restock Barang"}
          </button>
        </div>
      </div>
    </div>
  );
}