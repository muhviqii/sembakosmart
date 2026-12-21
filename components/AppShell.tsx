"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useClerk, UserButton } from "@clerk/nextjs";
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
  Menu,
  X,
  AlertTriangle,
  LogOut,
  ShieldAlert,
} from "lucide-react";

interface NavItem {
  key: string;
  label: string;
  shortLabel: string;
  href: string;
  icon: React.ElementType;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { key: "dashboard", label: "Dashboard", shortLabel: "Dashboard", href: "/", icon: LayoutGrid },
  { key: "kasir", label: "Kasir / POS", shortLabel: "Kasir", href: "/kasir", icon: Receipt },
  { key: "produk", label: "Data Produk", shortLabel: "Produk", href: "/produk", icon: Package },
  { key: "prediksi", label: "Prediksi Stok", shortLabel: "Prediksi", href: "/prediksi", icon: TrendingUp },
  { key: "stok", label: "Manajemen Stok", shortLabel: "Stok", href: "/manajemen-stok", icon: Archive },
  { key: "pembelian", label: "Pembelian Supplier", shortLabel: "Supplier", href: "/pembelian", icon: ShoppingCart },
  { key: "laporan", label: "Laporan Penjualan", shortLabel: "Laporan", href: "/laporan", icon: FileBarChart },
  { key: "pengguna", label: "Pengguna & Akses", shortLabel: "Akses", href: "/pengguna", icon: Users, adminOnly: true },
];

interface LowStockAlert {
  id: string;
  name: string;
  stock: number;
  minStock: number;
}

interface AuthUser {
  id: string;
  username: string;
  name: string;
  role: "ADMIN" | "KASIR";
  status?: "ACTIVE" | "PENDING" | "SUSPENDED";
  authSource?: "local" | "clerk";
  email?: string;
}

interface KasirPermissions {
  enabled: boolean;
  perms: Record<string, boolean>;
}

const DEFAULT_PERMS: KasirPermissions = {
  enabled: true,
  perms: {
    dashboard: true,
    kasir: true,
    produk: false,
    prediksi: false,
    stok: false,
    pembelian: false,
    laporan: false,
  },
};

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useClerk();
  const searchRef = useRef<HTMLInputElement>(null);

  const isAuthPage =
    pathname.startsWith("/sign-in") ||
    pathname.startsWith("/sign-up") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/demo");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [alerts, setAlerts] = useState<LowStockAlert[]>([]);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [kasirPerms, setKasirPerms] = useState<KasirPermissions>(DEFAULT_PERMS);
  const [loggingOut, setLoggingOut] = useState(false);

  const isAdmin = currentUser?.role === "ADMIN";
  const isKasir = currentUser?.role === "KASIR";

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (!currentUser || isAdmin) return true;
    if (item.adminOnly) return false;
    if (!kasirPerms.enabled) return false;
    return Boolean(kasirPerms.perms[item.key]);
  });

  const activeItem =
    NAV_ITEMS.find((item) =>
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) || (pathname === "/stok" ? NAV_ITEMS[4] : NAV_ITEMS[0]);

  const isRouteBlocked =
    isKasir &&
    (activeItem.adminOnly ||
      !kasirPerms.enabled ||
      !kasirPerms.perms[activeItem.key]);

  const firstAllowedHref = visibleNavItems[0]?.href || "/kasir";

  useEffect(() => {
    if (isAuthPage) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthPage]);

  useEffect(() => {
    if (isAuthPage) return;
    let mounted = true;

    const loadPermissions = () => {
      fetch("/api/permissions", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (mounted && data && typeof data.enabled === "boolean" && data.perms) {
            setKasirPerms({ enabled: data.enabled, perms: data.perms });
          }
        })
        .catch(() => {
          // keep default
        });
    };

    const loadAll = () => {
      fetch("/api/auth/me", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (mounted && data?.user) {
            setCurrentUser(data.user);
          }
        })
        .catch(() => {
          // handled by Clerk middleware
        });

      loadPermissions();

      fetch("/api/dashboard", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!mounted || !data) return;
          if (Array.isArray(data.lowStockProducts)) {
            setAlerts(data.lowStockProducts.slice(0, 6));
          }
        })
        .catch(() => {
          if (mounted) setAlerts([]);
        });
    };

    loadAll();

    // Real-time multi-HP sync every 20 seconds when tab is visible
    const interval = setInterval(() => {
      if (!document.hidden) {
        loadAll();
      }
    }, 20000);

    const handlePermsEvent = () => loadPermissions();
    window.addEventListener("sembakosmart:permissions-updated", handlePermsEvent);

    return () => {
      mounted = false;
      clearInterval(interval);
      window.removeEventListener("sembakosmart:permissions-updated", handlePermsEvent);
    };
  }, [pathname, isAuthPage]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/owner-logout", { method: "POST" }).catch(() => {});
      if (currentUser?.authSource === "clerk") {
        await signOut({ redirectUrl: "/sign-in" });
      } else {
        router.replace("/sign-in");
        router.refresh();
      }
    } finally {
      setLoggingOut(false);
    }
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalQuery.trim();
    if (!q) return;
    router.push(`/produk?q=${encodeURIComponent(q)}`);
    setGlobalQuery("");
  };

  if (isAuthPage) {
    return <>{children}</>;
  }

  // Gate pending or suspended accounts (internal store app: only 1 Owner + approved Cashiers)
  if (currentUser && currentUser.status && currentUser.status !== "ACTIVE") {
    const isPending = currentUser.status === "PENDING";
    return (
      <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E8EDF3] shadow-sm p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF3DF] text-[#C27816] flex items-center justify-center mx-auto">
            <ShieldAlert size={28} />
          </div>
          <div>
            <p className="text-[10px] font-extrabold tracking-widest text-[#16845B] uppercase mb-1">
              Portal Internal Toko Sembako Berkah Jaya
            </p>
            <h1 className="text-xl font-extrabold text-[#182230]">
              {isPending
                ? "Menunggu Persetujuan Pemilik Toko"
                : "Akun Karyawan Dinonaktifkan"}
            </h1>
            <p className="text-xs text-[#778397] mt-2 leading-relaxed">
              {isPending
                ? `Halo ${currentUser.name}, aplikasi SembakoSmart khusus untuk Pemilik (Kang Syarif) dan karyawan Kasir. Minta Kang Syarif menyetujui akun Anda di menu Pengguna & Akses.`
                : "Akses akun Anda sedang dinonaktifkan sementara oleh Pemilik Toko (Kang Syarif)."}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] text-xs text-[#637083]">
            Akun terdaftar:{" "}
            <strong className="text-[#182230]">
              {currentUser.email || currentUser.username}
            </strong>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="flex-1 h-10 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold transition"
            >
              Cek Status Persetujuan
            </button>
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="flex-1 h-10 rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
            >
              <LogOut size={14} /> {loggingOut ? "Keluar..." : "Keluar Akun"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayName = currentUser?.name || "SembakoSmart";
  const displayRole =
    currentUser?.role === "ADMIN"
      ? "Pemilik Toko"
      : currentUser
      ? "Kasir"
      : "Memuat...";

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#182230]">
      {/* Desktop Sidebar (252px) */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-[252px] flex-col bg-white border-r border-[#E8EDF3]">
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

        <div className="px-4 flex-1 overflow-y-auto">
          <div className="px-3 mb-2.5 text-[10px] font-bold tracking-[0.12em] text-[#9AA4B2] uppercase">
            Menu Utama
          </div>
          <nav className="space-y-1">
            {visibleNavItems.map((item) => {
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

        <div className="p-4 border-t border-[#F0F3F7] space-y-2.5">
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

          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] text-xs font-bold transition disabled:opacity-50"
          >
            <LogOut size={14} />
            {loggingOut ? "Keluar..." : "Keluar Akun"}
          </button>

          <div className="text-center text-[10px] font-semibold tracking-[0.12em] text-[#9AA4B2]">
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
              {visibleNavItems.map((item) => {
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
            <div className="p-4 border-t border-[#E8EDF3] space-y-3">
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#FEF2F2] text-[#DC2626] text-xs font-bold"
              >
                <LogOut size={14} /> {loggingOut ? "Keluar..." : "Keluar Akun"}
              </button>
              <div className="text-center text-[10px] font-semibold tracking-widest text-[#9AA4B2]">
                SEMBAKOSMART · V1.0
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="lg:pl-[252px] min-h-screen flex flex-col">
        {/* Sticky Topbar */}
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
                        Tidak ada peringatan stok saat ini.
                      </p>
                    ) : (
                      alerts.map((item) => (
                        <Link
                          key={item.id}
                          href={`/pembelian?productId=${item.id}`}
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
                                Stok: {item.stock} (Min: {item.minStock})
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FEECEE] text-[#D6453D] shrink-0">
                            {item.stock <= 0 ? "Habis" : "Menipis"}
                          </span>
                        </Link>
                      ))
                    )}
                  </div>
                  <Link
                    href="/pembelian"
                    onClick={() => setNotifOpen(false)}
                    className="block mt-2 pt-2 border-t border-[#E8EDF3] text-center text-xs font-bold text-[#16845B] hover:underline"
                  >
                    Input Stok Masuk / Restock →
                  </Link>
                </div>
              )}
            </div>

            {/* User Profile + Role Badge */}
            <div className="flex items-center gap-2.5 pl-1">
              <div className="hidden sm:block text-right leading-tight">
                <div className="text-[13px] font-bold text-[#182230] max-w-[150px] truncate">
                  {displayName}
                </div>
                <div className="text-[11px] font-semibold text-[#16845B]">
                  {displayRole}
                </div>
              </div>
              {currentUser?.authSource === "local" ? (
                <div
                  title={`${displayName} (${displayRole})`}
                  className="w-9 h-9 rounded-full bg-[#16845B] text-white text-xs font-extrabold flex items-center justify-center shadow-2xs"
                >
                  MS
                </div>
              ) : (
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "w-9 h-9",
                    },
                  }}
                />
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-7 py-6 pb-24 lg:pb-8">
          {isRouteBlocked ? (
            <div className="max-w-lg mx-auto mt-10 bg-white rounded-2xl border border-[#E8EDF3] shadow-xs p-8 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#FEECEE] text-[#D6453D] flex items-center justify-center mx-auto">
                <ShieldAlert size={28} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#182230]">
                  Akses Modul Dibatasi
                </h2>
                <p className="text-xs text-[#778397] mt-1.5 leading-relaxed">
                  {!kasirPerms.enabled
                    ? "Akses peran Kasir sedang dinonaktifkan sementara oleh Pemilik Toko."
                    : `Akun Kasir tidak memiliki izin untuk membuka modul "${activeItem.label}". Hubungi Pemilik Toko jika Anda memerlukan akses ini.`}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                {visibleNavItems.length > 0 && (
                  <Link
                    href={firstAllowedHref}
                    className="h-10 px-5 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold inline-flex items-center justify-center transition"
                  >
                    Kembali ke Modul Diizinkan
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="h-10 px-4 rounded-xl border border-[#E8EDF3] hover:border-[#DC2626] text-xs font-bold text-[#637083] hover:text-[#DC2626] inline-flex items-center gap-1.5 transition"
                >
                  <LogOut size={14} /> Ganti Akun
                </button>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8EDF3] px-2 py-1.5 grid grid-cols-5 gap-1">
        {visibleNavItems.slice(0, 4).map((item) => {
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

      {/* Panduan Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 bg-[#182230]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8EDF3]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3] mb-4">
              <h3 className="text-base font-bold text-[#182230]">
                Panduan Mulai Pakai SembakoSmart
              </h3>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-1 text-[#778397] hover:text-[#182230]"
              >
                <X size={18} />
              </button>
            </div>
            <ol className="space-y-3 text-[13px] text-[#4B5563] list-decimal list-inside">
              <li>
                <strong className="text-[#182230]">Cek Data Produk:</strong> Sesuaikan harga jual
                atau tambah barang baru sesuai kebutuhan Toko Berkah Jaya.
              </li>
              <li>
                <strong className="text-[#182230]">Input Stok Masuk:</strong> Buka{" "}
                <em>Pembelian Supplier</em> atau <em>Manajemen Stok</em> untuk memasukkan stok awal
                dari supplier (mis. BANDAR TELUR).
              </li>
              <li>
                <strong className="text-[#182230]">Mulai Transaksi Kasir:</strong> Di{" "}
                <em>Kasir / POS</em>, pilih barang, selesaikan pembayaran, lalu cetak atau kirim
                struk via WhatsApp.
              </li>
              <li>
                <strong className="text-[#182230]">Pantau Omzet &amp; Laporan:</strong> Semua
                transaksi otomatis terhubung ke Dashboard, Laporan Penjualan, Mutasi Stok, dan
                Prediksi Restock.
              </li>
            </ol>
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
