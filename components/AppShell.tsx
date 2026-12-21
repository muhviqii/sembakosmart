"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Receipt,
  Package,
  TrendingUp,
  Archive,
  ShoppingCart,
  FileBarChart,
  Users,
  Search,
  Bell,
  HelpCircle,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  AlertTriangle,
} from "lucide-react";

interface NavItem {
  label: string;
  shortLabel: string;
  href: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", shortLabel: "Dashboard", href: "/", icon: LayoutGrid },
  { label: "Kasir / POS", shortLabel: "Kasir", href: "/kasir", icon: Receipt },
  { label: "Data Produk", shortLabel: "Produk", href: "/produk", icon: Package },
  { label: "Prediksi Stok", shortLabel: "Prediksi", href: "/prediksi", icon: TrendingUp },
  { label: "Manajemen Stok", shortLabel: "Stok", href: "/manajemen-stok", icon: Archive },
  { label: "Pembelian Supplier", shortLabel: "Supplier", href: "/pembelian", icon: ShoppingCart },
  { label: "Laporan Penjualan", shortLabel: "Laporan", href: "/laporan", icon: FileBarChart },
  { label: "Pengguna & Akses", shortLabel: "Akses", href: "/pengguna", icon: Users },
];

interface LowStockAlert {
  id: string;
  name: string;
  stock: number;
  minStock: number;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [alerts, setAlerts] = useState<LowStockAlert[]>([
    { id: "demo-myk-012", name: "Minyak Goreng Kita 1L", stock: 8, minStock: 10 },
    { id: "demo-gul-008", name: "Gula Pasir Gulaku", stock: 5, minStock: 10 },
    { id: "demo-tpg-022", name: "Tepung Terigu Segitiga", stock: 2, minStock: 8 },
  ]);

  const activeItem =
    NAV_ITEMS.find((item) =>
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) || (pathname === "/stok" ? NAV_ITEMS[4] : NAV_ITEMS[0]);

  // Ctrl+K / Cmd+K shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Fetch low stock notifications
  useEffect(() => {
    let mounted = true;
    fetch("/api/dashboard")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!mounted || !data?.lowStockProducts) return;
        if (Array.isArray(data.lowStockProducts) && data.lowStockProducts.length > 0) {
          setAlerts(data.lowStockProducts.slice(0, 5));
        }
      })
      .catch(() => {
        // Fallback alerts already loaded
      });
    return () => {
      mounted = false;
    };
  }, [pathname]);

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalQuery.trim();
    if (!q) return;
    router.push(`/produk?q=${encodeURIComponent(q)}`);
    setGlobalQuery("");
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#182230]">
      {/* Desktop Sidebar (252px) */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-[252px] flex-col bg-white border-r border-[#E8EDF3]">
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 pt-6 pb-7">
          <div className="w-10 h-10 rounded-xl bg-[#16845B] text-white font-extrabold text-lg flex items-center justify-center shadow-sm shrink-0">
            S
          </div>
          <div className="min-w-0">
            <div className="text-[16px] font-extrabold tracking-tight text-[#182230] leading-tight">
              SembakoSmart
            </div>
            <div className="text-[11px] font-medium text-[#778397] mt-0.5 truncate">
              Berkah Jaya
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-4 flex-1 overflow-y-auto">
          <div className="px-3 mb-2.5 text-[10px] font-bold tracking-[0.12em] text-[#9AA4B2] uppercase">
            Menu Utama
          </div>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeItem.href === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] transition-colors ${
                    isActive
                      ? "bg-[#E8F7EF] text-[#16845B] font-bold"
                      : "text-[#637083] font-medium hover:bg-[#F3FAF6] hover:text-[#16845B]"
                  }`}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {isActive && (
                    <span className="absolute -right-4 top-1/2 -translate-y-1/2 w-1 h-6 rounded-l-full bg-[#16845B]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-[#F0F3F7]">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] hover:border-[#16845B]/40 transition text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-white border border-[#E8EDF3] flex items-center justify-center text-[#778397] shrink-0">
              <HelpCircle size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[12px] font-bold text-[#182230] leading-tight">
                Butuh bantuan?
              </div>
              <div className="text-[11px] text-[#778397] mt-0.5 truncate">
                Panduan penggunaan
              </div>
            </div>
            <ChevronRight size={14} className="text-[#9AA4B2] shrink-0" />
          </button>
          <div className="mt-3 text-center text-[10px] font-semibold tracking-[0.12em] text-[#9AA4B2]">
            SEMBAKOSMART · V1.0
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#182230]/40 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[270px] max-w-[85vw] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 py-5 border-b border-[#E8EDF3]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#16845B] text-white font-extrabold flex items-center justify-center">
                  S
                </div>
                <div>
                  <div className="text-sm font-extrabold text-[#182230]">SembakoSmart</div>
                  <div className="text-[11px] text-[#778397]">Toko Berkah Jaya</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-[#778397] hover:bg-[#F6F8FB]"
                aria-label="Tutup menu"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeItem.href === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm transition ${
                      isActive
                        ? "bg-[#E8F7EF] text-[#16845B] font-bold"
                        : "text-[#637083] font-medium hover:bg-[#F6F8FB]"
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#E8EDF3] text-center text-[10px] font-semibold tracking-widest text-[#9AA4B2]">
              SEMBAKOSMART · V1.0
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="lg:pl-[252px] min-h-screen flex flex-col">
        {/* Sticky Topbar (74px) */}
        <header className="sticky top-0 z-20 h-[70px] lg:h-[74px] bg-white/95 backdrop-blur-md border-b border-[#E8EDF3] px-4 md:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E8EDF3] text-[#637083] hover:bg-[#F6F8FB]"
              aria-label="Buka navigasi"
            >
              <Menu size={18} />
            </button>
            <div className="flex items-center gap-2 text-[13px] truncate">
              <span className="text-[#9AA4B2] hidden sm:inline">SembakoSmart</span>
              <span className="text-[#CBD5E1] hidden sm:inline">/</span>
              <strong className="text-[#182230] font-bold truncate">
                {activeItem.label}
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2.5 md:gap-4">
            {/* Search Box */}
            <form
              onSubmit={handleGlobalSearch}
              className="hidden md:flex items-center gap-2 w-[230px] lg:w-[260px] h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] focus-within:border-[#16845B] focus-within:bg-white transition"
            >
              <Search size={15} className="text-[#9AA4B2] shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Cari apa saja..."
                className="w-full bg-transparent text-[13px] text-[#182230] placeholder:text-[#9AA4B2] focus:outline-none"
              />
              <kbd className="px-1.5 py-0.5 text-[10px] font-semibold text-[#9AA4B2] bg-white border border-[#E8EDF3] rounded">
                ⌘K
              </kbd>
            </form>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative w-10 h-10 rounded-xl border border-[#E8EDF3] bg-white hover:bg-[#F8FAFC] flex items-center justify-center text-[#637083] transition"
                aria-label="Notifikasi stok"
              >
                <Bell size={18} />
                {alerts.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#ED695F] ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#E8EDF3] shadow-xl p-4 z-40">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3]">
                    <span className="text-xs font-bold text-[#182230]">
                      Peringatan Stok ({alerts.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[#9AA4B2] hover:text-[#182230]"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="py-2 space-y-2 max-h-60 overflow-y-auto">
                    {alerts.length === 0 ? (
                      <p className="text-xs text-[#778397] py-4 text-center">
                        Semua stok dalam kondisi aman.
                      </p>
                    ) : (
                      alerts.map((item) => (
                        <Link
                          key={item.id}
                          href="/manajemen-stok"
                          onClick={() => setNotifOpen(false)}
                          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F6F8FB] transition"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#FFF3DF] text-[#D18B24] flex items-center justify-center shrink-0">
                              <AlertTriangle size={14} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#182230] truncate">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-[#778397]">
                                Tersisa {item.stock} (Min: {item.minStock})
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FEECEE] text-[#D6453D] shrink-0">
                            {item.stock <= Math.max(2, Math.floor(item.minStock / 2))
                              ? "Kritis"
                              : "Menipis"}
                          </span>
                        </Link>
                      ))
                    )}
                  </div>
                  <Link
                    href="/prediksi"
                    onClick={() => setNotifOpen(false)}
                    className="block mt-2 pt-2 border-t border-[#E8EDF3] text-center text-xs font-bold text-[#16845B] hover:underline"
                  >
                    Lihat Prediksi & Restock →
                  </Link>
                </div>
              )}
            </div>

            {/* Profile */}
            <Link
              href="/pengguna"
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-[#F6F8FB] transition"
            >
              <div className="w-9 h-9 rounded-full bg-[#E8F7EF] text-[#16845B] font-bold text-xs flex items-center justify-center shrink-0">
                SY
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-[13px] font-bold text-[#182230]">Syarif</div>
                <div className="text-[11px] text-[#778397]">Pemilik Toko</div>
              </div>
              <ChevronDown size={14} className="hidden sm:block text-[#9AA4B2]" />
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-7 py-6 pb-24 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (Dual-UI Mobile-First) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8EDF3] px-2 py-1.5 grid grid-cols-5 gap-1">
        {[
          NAV_ITEMS[0],
          NAV_ITEMS[1],
          NAV_ITEMS[2],
          NAV_ITEMS[4],
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeItem.href === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition ${
                isActive ? "text-[#16845B] bg-[#E8F7EF]" : "text-[#778397]"
              }`}
            >
              <Icon size={18} />
              <span className="mt-0.5 truncate">{item.shortLabel}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold text-[#778397]"
        >
          <Menu size={18} />
          <span className="mt-0.5">Lainnya</span>
        </button>
      </nav>

      {/* Panduan Penggunaan Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 bg-[#182230]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8EDF3]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3] mb-4">
              <h3 className="text-base font-bold text-[#182230]">
                Panduan Singkat SembakoSmart
              </h3>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-1 text-[#778397] hover:text-[#182230]"
              >
                <X size={18} />
              </button>
            </div>
            <ul className="space-y-3 text-[13px] text-[#4B5563]">
              <li>
                <strong className="text-[#182230]">1. Data Produk:</strong> Tambahkan daftar barang,
                SKU, kategori, harga beli/jual, dan batas stok minimum.
              </li>
              <li>
                <strong className="text-[#182230]">2. Kasir / POS:</strong> Pilih barang belanjaan
                pelanggan, atur jumlah, lalu selesaikan pembayaran (Tunai/QRIS/Debit). Stok otomatis
                berkurang.
              </li>
              <li>
                <strong className="text-[#182230]">3. Manajemen Stok & Pembelian:</strong> Catat
                barang masuk dari supplier atau lakukan penyesuaian stok opname.
              </li>
              <li>
                <strong className="text-[#182230]">4. Prediksi & Laporan:</strong> Pantau stok
                kritis yang perlu restock dan ekspor laporan penjualan ke CSV.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold transition"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
