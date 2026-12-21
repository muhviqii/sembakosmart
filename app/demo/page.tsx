"use client";

import React, { useEffect, useRef, useState } from "react";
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
  RotateCcw,
  Sparkles,
  User,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  DemoRole,
  getDemoSandboxLowStock,
  getDemoSandboxPermissions,
  installDemoSandboxFetch,
  resetDemoSandbox,
  setDemoSandboxRole,
  uninstallDemoSandboxFetch,
} from "@/lib/demo-sandbox-fetch";

// Mount the LITERAL 8 original SembakoSmart page components for 100% identical UI/UX & behavior
import DashboardPage from "@/app/page";
import KasirPage from "@/app/kasir/page";
import ProductsPage from "@/app/produk/page";
import PrediksiPage from "@/app/prediksi/page";
import StockManagementPage from "@/app/manajemen-stok/page";
import PembelianPage from "@/app/pembelian/page";
import LaporanPage from "@/app/laporan/page";
import UsersPage from "@/app/pengguna/page";

type ModuleKey =
  | "dashboard"
  | "kasir"
  | "produk"
  | "prediksi"
  | "stok"
  | "pembelian"
  | "laporan"
  | "pengguna";

interface NavItem {
  key: ModuleKey;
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

const PATH_TO_MODULE: Record<string, ModuleKey> = {
  "/": "dashboard",
  "/kasir": "kasir",
  "/produk": "produk",
  "/prediksi": "prediksi",
  "/manajemen-stok": "stok",
  "/stok": "stok",
  "/pembelian": "pembelian",
  "/laporan": "laporan",
  "/pengguna": "pengguna",
};

export default function InteractiveDemoPage() {
  // Install in-memory sandbox fetch interceptor before any child page fetches /api/*
  const [sandboxReady, setSandboxReady] = useState(false);
  const [isDemoLoggedIn, setIsDemoLoggedIn] = useState(false);
  const [demoLoginUser, setDemoLoginUser] = useState("admin");
  const [demoLoginPass, setDemoLoginPass] = useState("admin");
  const [showDemoPass, setShowDemoPass] = useState(false);

  const [role, setRole] = useState<DemoRole>("ADMIN");
  const [activeTab, setActiveTab] = useState<ModuleKey>("dashboard");
  const [renderEpoch, setRenderEpoch] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [kasirPerms, setKasirPerms] = useState(() => getDemoSandboxPermissions());
  const [alerts, setAlerts] = useState(() => getDemoSandboxLowStock());
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    installDemoSandboxFetch();
    const t = setTimeout(() => setSandboxReady(true), 0);

    const handlePermsUpdated = () => {
      setKasirPerms({ ...getDemoSandboxPermissions() });
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("sembakosmart:permissions-updated", handlePermsUpdated);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(t);
      window.removeEventListener("sembakosmart:permissions-updated", handlePermsUpdated);
      window.removeEventListener("keydown", handleKeyDown);
      uninstallDemoSandboxFetch();
    };
  }, []);

  // Refresh low-stock bell badge & permissions whenever activeTab or renderEpoch changes
  useEffect(() => {
    if (!sandboxReady || !isDemoLoggedIn) return;
    const t = setTimeout(() => {
      setAlerts([...getDemoSandboxLowStock()]);
      setKasirPerms({ ...getDemoSandboxPermissions() });
    }, 150);
    return () => clearTimeout(t);
  }, [activeTab, renderEpoch, role, sandboxReady, isDemoLoggedIn]);

  const switchRole = (nextRole: DemoRole) => {
    setDemoSandboxRole(nextRole);
    setRole(nextRole);
    setRenderEpoch((e) => e + 1);
  };

  const enterDemo = (chosenRole: DemoRole) => {
    installDemoSandboxFetch();
    setDemoSandboxRole(chosenRole);
    setRole(chosenRole);
    setActiveTab(chosenRole === "ADMIN" ? "dashboard" : "kasir");
    setIsDemoLoggedIn(true);
    setRenderEpoch((e) => e + 1);
  };

  const handleResetDemo = () => {
    resetDemoSandbox(role);
    setKasirPerms({ ...getDemoSandboxPermissions() });
    setAlerts([...getDemoSandboxLowStock()]);
    setActiveTab("dashboard");
    setRenderEpoch((e) => e + 1);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/demo");
    }
  };

  const navigateDemo = (target: ModuleKey, queryString = "") => {
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/demo${queryString}`);
    }
    setActiveTab(target);
    setRenderEpoch((e) => e + 1);
  };

  // Intercept clicks on internal Next.js <Link href="/..."> inside the real mounted pages
  const handleContentLinkCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement).closest("a");
    if (!anchor) return;
    const rawHref = anchor.getAttribute("href");
    if (!rawHref || rawHref.startsWith("http") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
      return;
    }
    try {
      const url = new URL(rawHref, window.location.origin);
      const matched = PATH_TO_MODULE[url.pathname];
      if (matched) {
        e.preventDefault();
        e.stopPropagation();
        navigateDemo(matched, url.search);
      } else if (url.pathname.startsWith("/sign-in") || url.pathname.startsWith("/login")) {
        e.preventDefault();
        e.stopPropagation();
        setIsDemoLoggedIn(false);
      }
    } catch {
      // ignore invalid href
    }
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalQuery.trim();
    if (!q) return;
    setGlobalQuery("");
    navigateDemo("produk", `?q=${encodeURIComponent(q)}`);
  };

  // 1. Dummy Demo Login Screen (100% same UI/UX as real /sign-in, no Google login, any input or 1-click!)
  if (!isDemoLoggedIn) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] flex flex-col items-center justify-center p-4 py-10">
        <div className="mb-6 text-center space-y-2.5">
          <div className="w-14 h-14 rounded-2xl bg-[#16845B] text-white font-extrabold text-2xl flex items-center justify-center mx-auto shadow-md">
            S
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#182230]">
              SembakoSmart
            </h1>
            <p className="text-xs font-semibold text-[#778397] mt-1">
              Mode Demo Interaktif · Simulasi POS &amp; Manajemen Stok Sembako
            </p>
          </div>
        </div>

        <div className="w-full max-w-[420px] bg-white rounded-2xl border border-[#E8EDF3] shadow-sm p-6 sm:p-7 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-[#182230]">
                Masuk ke Demo
              </h2>
              <p className="text-xs text-[#778397] mt-0.5">
                Ketik username/sandi bebas atau langsung klik masuk (tanpa akun Google).
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#E8F7EF] text-[#16845B] text-[10px] font-extrabold uppercase shrink-0">
              Sandbox
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              enterDemo("ADMIN");
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-[#182230] mb-1.5">
                Username (Bebas / Dummy)
              </label>
              <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] focus-within:border-[#16845B] focus-within:bg-white transition">
                <User size={16} className="text-[#9AA4B2] shrink-0" />
                <input
                  type="text"
                  value={demoLoginUser}
                  onChange={(e) => setDemoLoginUser(e.target.value)}
                  placeholder="Ketik username apa saja..."
                  className="w-full bg-transparent text-sm text-[#182230] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#182230] mb-1.5">
                Kata Sandi (Bebas / Dummy)
              </label>
              <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] focus-within:border-[#16845B] focus-within:bg-white transition">
                <Lock size={16} className="text-[#9AA4B2] shrink-0" />
                <input
                  type={showDemoPass ? "text" : "password"}
                  value={demoLoginPass}
                  onChange={(e) => setDemoLoginPass(e.target.value)}
                  placeholder="Ketik kata sandi apa saja..."
                  className="w-full bg-transparent text-sm text-[#182230] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowDemoPass((v) => !v)}
                  className="text-[#9AA4B2] hover:text-[#182230]"
                  aria-label="Tampilkan sandi"
                >
                  {showDemoPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-sm font-bold shadow-xs transition"
              >
                Masuk sebagai Pemilik (Demo)
              </button>
              <button
                type="button"
                onClick={() => enterDemo("KASIR")}
                className="w-full h-10 rounded-xl bg-[#EAF1FF] hover:bg-[#DCE8FF] text-[#477CCE] text-xs font-extrabold transition"
              >
                Masuk sebagai Kasir (Demo RBAC)
              </button>
            </div>
          </form>

          <p className="text-[11px] text-center text-[#778397] pt-2 border-t border-[#F0F3F7]">
            Simulasi lokal 100% terpisah — tidak memerlukan login Google dan tidak terhubung ke toko asli.
          </p>
        </div>

        <p className="mt-6 text-center text-[11px] text-[#9AA4B2]">
          SembakoSmart V1.0 · Interactive Sandbox Demo
        </p>
      </div>
    );
  }

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (role === "ADMIN") return true;
    if (item.adminOnly) return false;
    if (!kasirPerms.enabled) return false;
    return Boolean(kasirPerms.perms[item.key]);
  });

  const activeItem = NAV_ITEMS.find((i) => i.key === activeTab) || NAV_ITEMS[0];
  const isRouteBlocked =
    role === "KASIR" &&
    (activeItem.adminOnly || !kasirPerms.enabled || !kasirPerms.perms[activeItem.key]);

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#182230]">
      {/* Thin Single-Row Top Sandbox Switcher Bar (never wraps on mobile!) */}
      <div className="sticky top-0 z-40 h-[44px] bg-[#0F172A] text-white border-b border-white/10 px-3 sm:px-4 flex items-center justify-between gap-2 overflow-hidden">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full bg-[#16845B] text-[10px] font-extrabold tracking-wider uppercase shrink-0">
            <Sparkles size={11} />
            <span className="sm:hidden">Demo</span>
            <span className="hidden sm:inline">Mode Demo Sandbox</span>
          </span>
          <span className="text-[11px] text-[#CBD5E1] hidden md:inline truncate">
            Tampilan &amp; fungsi 100% sama dengan aplikasi asli · Data simulasi lokal (terpisah dari toko asli).
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="inline-flex p-0.5 rounded-lg bg-white/10 border border-white/15">
            <button
              type="button"
              onClick={() => switchRole("ADMIN")}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition ${
                role === "ADMIN" ? "bg-[#16845B] text-white" : "text-[#CBD5E1] hover:text-white"
              }`}
            >
              <span className="sm:hidden">Pemilik</span>
              <span className="hidden sm:inline">Pemilik (ADMIN)</span>
            </button>
            <button
              type="button"
              onClick={() => switchRole("KASIR")}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition ${
                role === "KASIR" ? "bg-[#477CCE] text-white" : "text-[#CBD5E1] hover:text-white"
              }`}
            >
              <span className="sm:hidden">Kasir</span>
              <span className="hidden sm:inline">Kasir (KASIR)</span>
            </button>
          </div>
          <button
            type="button"
            onClick={handleResetDemo}
            className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold inline-flex items-center gap-1 transition"
            aria-label="Reset Demo"
          >
            <RotateCcw size={11} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Exact AppShell Desktop Sidebar (252px) */}
      <aside className="hidden lg:flex fixed top-[44px] bottom-0 left-0 z-30 w-[252px] flex-col bg-white border-r border-[#E8EDF3]">
        <div className="flex items-center gap-3 px-6 pt-6 pb-7">
          <div className="w-10 h-10 rounded-xl bg-[#16845B] text-white font-extrabold text-lg flex items-center justify-center shadow-sm shrink-0">
            S
          </div>
          <div className="min-w-0">
            <div className="text-[16px] font-extrabold tracking-tight text-[#182230] leading-tight">
              SembakoSmart
            </div>
            <div className="text-[11px] font-medium text-[#778397] mt-0.5 truncate">
              Berkah Jaya (Demo)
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
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigateDemo(item.key)}
                  className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] transition-colors text-left ${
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
                </button>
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
            onClick={() => setIsDemoLoggedIn(false)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] text-xs font-bold transition"
          >
            <LogOut size={14} /> Keluar Akun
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
                  <div className="text-[11px] text-[#778397]">Mode Demo</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-[#778397] hover:bg-[#F6F8FB]"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      navigateDemo(item.key);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm transition text-left ${
                      isActive
                        ? "bg-[#E8F7EF] text-[#16845B] font-bold"
                        : "text-[#637083] font-medium hover:bg-[#F6F8FB]"
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#E8EDF3] space-y-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsDemoLoggedIn(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#FEF2F2] text-[#DC2626] text-xs font-bold"
              >
                <LogOut size={14} /> Keluar Akun
              </button>
              <div className="text-center text-[10px] font-semibold tracking-widest text-[#9AA4B2]">
                SEMBAKOSMART · V1.0
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area (100% identical to AppShell) */}
      <div className="lg:pl-[252px] min-h-[calc(100vh-44px)] flex flex-col">
        <header className="sticky top-[44px] z-20 h-[70px] lg:h-[74px] bg-white/95 backdrop-blur-md border-b border-[#E8EDF3] px-4 md:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden w-8 h-8 rounded-lg bg-[#16845B] text-white font-extrabold text-sm flex items-center justify-center shadow-2xs shrink-0">
              S
            </div>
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
                onClick={() => {
                  setAlerts([...getDemoSandboxLowStock()]);
                  setNotifOpen((prev) => !prev);
                }}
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
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigateDemo("pembelian", `?productId=${item.id}`);
                          }}
                          className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F6F8FB] transition text-left"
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
                        </button>
                      ))
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigateDemo("pembelian");
                    }}
                    className="w-full mt-2 pt-2 border-t border-[#E8EDF3] text-center text-xs font-bold text-[#16845B] hover:underline"
                  >
                    Input Stok Masuk / Restock →
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 pl-1">
              <div className="hidden sm:block text-right leading-tight">
                <div className="text-[13px] font-bold text-[#182230]">
                  {role === "ADMIN" ? "Pemilik Toko (Demo)" : "Kasir (Demo)"}
                </div>
                <div className="text-[11px] font-semibold text-[#16845B]">
                  {role === "ADMIN" ? "Pemilik Toko" : "Kasir"}
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#16845B] text-white text-xs font-extrabold flex items-center justify-center shadow-2xs">
                {role === "ADMIN" ? "PM" : "KS"}
              </div>
            </div>
          </div>
        </header>

        {/* Render the LITERAL ORIGINAL 8 PAGES inside our isolated in-memory fetch sandbox */}
        <main
          onClickCapture={handleContentLinkCapture}
          className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-7 py-6 pb-24 lg:pb-8"
        >
          {!sandboxReady ? (
            <div className="py-20 text-center text-xs text-[#778397]">
              Menyiapkan sandbox demo...
            </div>
          ) : isRouteBlocked ? (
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
                    : `Akun Kasir tidak memiliki izin untuk membuka modul "${activeItem.label}". Ubah sakelar izin melalui mode Pemilik (ADMIN).`}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                {visibleNavItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigateDemo(visibleNavItems[0].key)}
                    className="h-10 px-5 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold inline-flex items-center justify-center transition"
                  >
                    Kembali ke Modul Diizinkan
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => switchRole("ADMIN")}
                  className="h-10 px-4 rounded-xl border border-[#E8EDF3] hover:border-[#16845B] text-xs font-bold text-[#182230] transition"
                >
                  Switch ke Pemilik (ADMIN)
                </button>
              </div>
            </div>
          ) : (
            <div key={`${activeTab}-${role}-${renderEpoch}`}>
              {activeTab === "dashboard" && <DashboardPage />}
              {activeTab === "kasir" && <KasirPage />}
              {activeTab === "produk" && <ProductsPage />}
              {activeTab === "prediksi" && <PrediksiPage />}
              {activeTab === "stok" && <StockManagementPage />}
              {activeTab === "pembelian" && <PembelianPage />}
              {activeTab === "laporan" && <LaporanPage />}
              {activeTab === "pengguna" && <UsersPage />}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation (always centered & evenly distributed) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8EDF3] px-3 py-1.5 flex items-center justify-around gap-1">
        {visibleNavItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => navigateDemo(item.key)}
              className={`flex-1 max-w-[104px] flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-semibold transition ${
                isActive ? "text-[#16845B] bg-[#E8F7EF]" : "text-[#778397]"
              }`}
            >
              <Icon size={18} />
              <span className="mt-0.5 truncate max-w-full">{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex-1 max-w-[104px] flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-semibold text-[#778397]"
        >
          <Menu size={18} />
          <span className="mt-0.5">Lainnya</span>
        </button>
      </nav>

      {/* Panduan Modal (identical to AppShell) */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 bg-[#182230]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8EDF3]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3] mb-4">
              <h3 className="text-base font-bold text-[#182230]">
                Panduan Mode Demo SembakoSmart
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
                <strong className="text-[#182230]">100% Sama dengan Aplikasi Asli:</strong> Seluruh 8 modul menggunakan komponen tampilan &amp; fitur asli SembakoSmart.
              </li>
              <li>
                <strong className="text-[#182230]">Bebas Uji Coba:</strong> Coba tambah/edit produk, proses transaksi di Kasir/POS, cetak/WhatsApp struk, stok opname, restock supplier, dan ekspor CSV.
              </li>
              <li>
                <strong className="text-[#182230]">Uji RBAC Langsung:</strong> Ubah sakelar izin di <em>Pengguna &amp; Akses</em> lalu klik <strong>Kasir (KASIR)</strong> di bar atas.
              </li>
              <li>
                <strong className="text-[#182230]">100% Aman &amp; Terisolasi:</strong> Semua data hanya simulasi lokal di browser Anda, tidak pernah menyentuh database asli toko.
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
