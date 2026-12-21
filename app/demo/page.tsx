"use client";

import React, { useMemo, useState } from "react";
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
  Plus,
  Minus,
  Trash2,
  Check,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  Banknote,
  QrCode,
  CreditCard,
  BarChart2,
  Box,
  ArrowRight,
  Menu,
  X,
  Download,
  Lock,
  Sparkles,
  MessageCircle,
  Printer,
  Pencil,
  UserPlus,
  SlidersHorizontal,
  Eye,
  Bell,
  HelpCircle,
  ChevronRight,
  AlertTriangle,
  LogOut,
  User,
  EyeOff,
} from "lucide-react";
import { formatRupiah, getInitials, getProductStatus } from "@/lib/format";

type ModuleKey =
  | "dashboard"
  | "kasir"
  | "produk"
  | "prediksi"
  | "stok"
  | "pembelian"
  | "laporan"
  | "pengguna";

type DemoRole = "ADMIN" | "KASIR";
type PaymentMethod = "CASH" | "QRIS" | "DEBIT";

interface DemoProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  avgDailySales: number;
}

interface DemoCartItem {
  productId: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
}

interface DemoSale {
  id: string;
  invoiceNumber: string;
  cashierName: string;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  paidAmount: number;
  changeAmount: number;
  createdAt: string;
  items: { productId: string; name: string; quantity: number; price: number; subtotal: number }[];
}

interface DemoMovement {
  id: string;
  productName: string;
  type: "IN" | "OUT" | "ADJUSTMENT";
  quantity: number;
  reason: string;
  actor: string;
  createdAt: string;
}

interface DemoPurchase {
  id: string;
  supplierName: string;
  productName: string;
  quantity: number;
  unit: string;
  buyPrice: number;
  totalAmount: number;
  createdAt: string;
}

interface DemoUser {
  id: string;
  name: string;
  username: string;
  role: "ADMIN" | "KASIR";
  status: "ACTIVE" | "SUSPENDED";
}

const INITIAL_USERS: DemoUser[] = [
  { id: "u1", name: "Pemilik Toko (Demo)", username: "pemilik-demo", role: "ADMIN", status: "ACTIVE" },
  { id: "u2", name: "Kasir Shift Pagi (Demo)", username: "kasir-pagi", role: "KASIR", status: "ACTIVE" },
];

const INITIAL_PURCHASES: DemoPurchase[] = [
  {
    id: "po1",
    supplierName: "BANDAR TELUR (Demo)",
    productName: "Beras Premium 5kg",
    quantity: 10,
    unit: "sak",
    buyPrice: 68000,
    totalAmount: 680000,
    createdAt: "Kemarin, 16:20",
  },
];

const INITIAL_PRODUCTS: DemoProduct[] = [
  { id: "p1", name: "Beras Premium 5kg", sku: "BRS-001", category: "Beras", unit: "sak", buyPrice: 68000, sellPrice: 75000, stock: 18, minStock: 6, avgDailySales: 4.2 },
  { id: "p2", name: "Minyak Goreng 1L (Dus)", sku: "MYK-001", category: "Minyak", unit: "dus", buyPrice: 213000, sellPrice: 228000, stock: 4, minStock: 5, avgDailySales: 2.1 },
  { id: "p3", name: "Telur Ayam 15 Kg", sku: "TLR-001", category: "Telur & Protein", unit: "peti", buyPrice: 375000, sellPrice: 405000, stock: 3, minStock: 5, avgDailySales: 1.8 },
  { id: "p4", name: "Gula Putih GMP 50kg", sku: "GUL-002", category: "Gula", unit: "sak", buyPrice: 890000, sellPrice: 925000, stock: 2, minStock: 3, avgDailySales: 0.9 },
  { id: "p5", name: "Gula Merah /bal 10 kg", sku: "GUL-001", category: "Gula", unit: "bal", buyPrice: 160000, sellPrice: 175000, stock: 9, minStock: 3, avgDailySales: 1.4 },
  { id: "p6", name: "Segitiga Biru 25kg", sku: "TPG-003", category: "Tepung", unit: "sak", buyPrice: 228000, sellPrice: 245000, stock: 7, minStock: 3, avgDailySales: 1.2 },
  { id: "p7", name: "Gas LPG 3kg", sku: "GAS-001", category: "Gas & Rumah", unit: "tabung", buyPrice: 22000, sellPrice: 25000, stock: 12, minStock: 10, avgDailySales: 6.5 },
  { id: "p8", name: "Vit 1500 ml (Dus)", sku: "MNM-001", category: "Minuman", unit: "dus", buyPrice: 40000, sellPrice: 46000, stock: 14, minStock: 5, avgDailySales: 3.1 },
  { id: "p9", name: "Pucuk Harum 330ml (Dus)", sku: "MNM-003", category: "Minuman", unit: "dus", buyPrice: 60000, sellPrice: 68000, stock: 11, minStock: 5, avgDailySales: 2.4 },
  { id: "p10", name: "Kerupuk Sari Udang /ball", sku: "MKN-001", category: "Makanan", unit: "bal", buyPrice: 77000, sellPrice: 85000, stock: 6, minStock: 3, avgDailySales: 1.1 },
  { id: "p11", name: "Tepung Beras /dus", sku: "TPG-004", category: "Tepung", unit: "dus", buyPrice: 180000, sellPrice: 195000, stock: 5, minStock: 3, avgDailySales: 0.8 },
  { id: "p12", name: "Air Isi Ulang Galon", sku: "MNM-002", category: "Minuman", unit: "galon", buyPrice: 5000, sellPrice: 7000, stock: 24, minStock: 10, avgDailySales: 8.0 },
];

const INITIAL_SALES: DemoSale[] = [
  {
    id: "s1",
    invoiceNumber: "DEMO-2026-1001",
    cashierName: "Kasir Demo (Shift Pagi)",
    paymentMethod: "CASH",
    totalAmount: 480000,
    paidAmount: 500000,
    changeAmount: 20000,
    createdAt: "Hari ini, 08:42",
    items: [
      { productId: "p1", name: "Beras Premium 5kg", quantity: 1, price: 75000, subtotal: 75000 },
      { productId: "p3", name: "Telur Ayam 15 Kg", quantity: 1, price: 405000, subtotal: 405000 },
    ],
  },
  {
    id: "s2",
    invoiceNumber: "DEMO-2026-1002",
    cashierName: "Kasir Demo (Shift Pagi)",
    paymentMethod: "QRIS",
    totalAmount: 303000,
    paidAmount: 303000,
    changeAmount: 0,
    createdAt: "Hari ini, 10:15",
    items: [
      { productId: "p2", name: "Minyak Goreng 1L (Dus)", quantity: 1, price: 228000, subtotal: 228000 },
      { productId: "p7", name: "Gas LPG 3kg", quantity: 3, price: 25000, subtotal: 75000 },
    ],
  },
  {
    id: "s3",
    invoiceNumber: "DEMO-2026-1003",
    cashierName: "Pemilik Demo",
    paymentMethod: "DEBIT",
    totalAmount: 242000,
    paidAmount: 242000,
    changeAmount: 0,
    createdAt: "Hari ini, 11:30",
    items: [
      { productId: "p5", name: "Gula Merah /bal 10 kg", quantity: 1, price: 175000, subtotal: 175000 },
      { productId: "p9", name: "Pucuk Harum 330ml (Dus)", quantity: 1, price: 68000, subtotal: 68000 },
    ],
  },
];

const INITIAL_MOVEMENTS: DemoMovement[] = [
  { id: "m1", productName: "Telur Ayam 15 Kg", type: "OUT", quantity: 1, reason: "Penjualan DEMO-2026-1001", actor: "Kasir Demo", createdAt: "Hari ini, 08:42" },
  { id: "m2", productName: "Minyak Goreng 1L (Dus)", type: "OUT", quantity: 1, reason: "Penjualan DEMO-2026-1002", actor: "Kasir Demo", createdAt: "Hari ini, 10:15" },
  { id: "m3", productName: "Beras Premium 5kg", type: "IN", quantity: 10, reason: "Restock Supplier BANDAR TELUR (Demo)", actor: "Pemilik Demo", createdAt: "Kemarin, 16:20" },
];

const DEFAULT_KASIR_PERMS: Record<string, boolean> = {
  dashboard: true,
  kasir: true,
  produk: false,
  prediksi: false,
  stok: false,
  pembelian: false,
  laporan: false,
};

const NAV_ITEMS: {
  key: ModuleKey;
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  adminOnly?: boolean;
}[] = [
  { key: "dashboard", label: "Dashboard", shortLabel: "Dashboard", icon: LayoutGrid },
  { key: "kasir", label: "Kasir / POS", shortLabel: "Kasir", icon: Receipt },
  { key: "produk", label: "Data Produk", shortLabel: "Produk", icon: Package },
  { key: "prediksi", label: "Prediksi Stok", shortLabel: "Prediksi", icon: TrendingUp },
  { key: "stok", label: "Manajemen Stok", shortLabel: "Stok", icon: Archive },
  { key: "pembelian", label: "Pembelian Supplier", shortLabel: "Supplier", icon: ShoppingCart },
  { key: "laporan", label: "Laporan Penjualan", shortLabel: "Laporan", icon: FileBarChart },
  { key: "pengguna", label: "Pengguna & Akses", shortLabel: "Akses", icon: Users, adminOnly: true },
];

export default function InteractiveDemoPage() {
  const [isDemoLoggedIn, setIsDemoLoggedIn] = useState(false);
  const [demoLoginUser, setDemoLoginUser] = useState("admin");
  const [demoLoginPass, setDemoLoginPass] = useState("admin");
  const [showDemoPass, setShowDemoPass] = useState(false);
  const [role, setRole] = useState<DemoRole>("ADMIN");
  const [activeTab, setActiveTab] = useState<ModuleKey>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sandbox local state (100% isolated — ZERO database / API calls)
  const [products, setProducts] = useState<DemoProduct[]>(INITIAL_PRODUCTS);
  const [sales, setSales] = useState<DemoSale[]>(INITIAL_SALES);
  const [movements, setMovements] = useState<DemoMovement[]>(INITIAL_MOVEMENTS);
  const [purchases, setPurchases] = useState<DemoPurchase[]>(INITIAL_PURCHASES);
  const [demoUsers, setDemoUsers] = useState<DemoUser[]>(INITIAL_USERS);
  const [kasirEnabled, setKasirEnabled] = useState(true);
  const [kasirPerms, setKasirPerms] = useState<Record<string, boolean>>(DEFAULT_KASIR_PERMS);
  const [toast, setToast] = useState("");

  // POS state
  const [searchPos, setSearchPos] = useState("");
  const [catPos, setCatPos] = useState("Semua");
  const [cart, setCart] = useState<DemoCartItem[]>([]);
  const [discountPos, setDiscountPos] = useState<string>("0");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [paidAmount, setPaidAmount] = useState("");
  const [lastReceipt, setLastReceipt] = useState<DemoSale | null>(null);

  // Add / Edit Product Demo state
  const [searchProd, setSearchProd] = useState("");
  const [newProdOpen, setNewProdOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<DemoProduct | null>(null);
  const [newProdName, setNewProdName] = useState("");
  const [newProdCat, setNewProdCat] = useState("Beras");
  const [newProdBuy, setNewProdBuy] = useState("50000");
  const [newProdSell, setNewProdSell] = useState("58000");
  const [newProdStock, setNewProdStock] = useState("10");

  // Stock Opname / Mutasi modal state
  const [opnameOpen, setOpnameOpen] = useState(false);
  const [opnameProdId, setOpnameProdId] = useState(INITIAL_PRODUCTS[0].id);
  const [opnameType, setOpnameType] = useState<"IN" | "OUT" | "ADJUSTMENT">("ADJUSTMENT");
  const [opnameQty, setOpnameQty] = useState("5");
  const [opnameReason, setOpnameReason] = useState("Stok opname fisik (Demo)");

  // Restock Supplier state
  const [restockSupplier, setRestockSupplier] = useState("BANDAR TELUR (Demo)");
  const [restockProductId, setRestockProductId] = useState(INITIAL_PRODUCTS[1].id);
  const [restockQty, setRestockQty] = useState("10");
  const [stockView, setStockView] = useState<"STOCK" | "HISTORY">("STOCK");

  // UI chrome state (matching real AppShell & Dashboard)
  const [period, setPeriod] = useState<"today" | "7d" | "30d">("today");
  const [globalQuery, setGlobalQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  // Laporan filter state
  const [reportMethod, setReportMethod] = useState<"ALL" | PaymentMethod>("ALL");

  // Add Kasir Demo modal state
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const resetDemo = () => {
    setProducts(INITIAL_PRODUCTS);
    setSales(INITIAL_SALES);
    setMovements(INITIAL_MOVEMENTS);
    setPurchases(INITIAL_PURCHASES);
    setDemoUsers(INITIAL_USERS);
    setKasirEnabled(true);
    setKasirPerms(DEFAULT_KASIR_PERMS);
    setCart([]);
    setDiscountPos("0");
    setLastReceipt(null);
    setRole("ADMIN");
    setActiveTab("dashboard");
    showToast("Sandbox demo di-reset ke kondisi awal.");
  };

  const visibleNav = useMemo(() => {
    return NAV_ITEMS.filter((item) => {
      if (role === "ADMIN") return true;
      if (item.adminOnly) return false;
      if (!kasirEnabled) return false;
      return Boolean(kasirPerms[item.key]);
    });
  }, [role, kasirEnabled, kasirPerms]);

  const activeNavMeta = NAV_ITEMS.find((n) => n.key === activeTab) || NAV_ITEMS[0];
  const isBlocked =
    role === "KASIR" &&
    (activeNavMeta.adminOnly || !kasirEnabled || !kasirPerms[activeTab]);

  // Derived metrics
  const totalSalesAmount = useMemo(
    () => sales.reduce((s, x) => s + x.totalAmount, 0),
    [sales]
  );
  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= p.minStock).sort((a, b) => a.stock - b.stock),
    [products]
  );
  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );
  const filteredPosProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = catPos === "Semua" || p.category === catPos;
      const q = searchPos.trim().toLowerCase();
      const matchQ =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, catPos, searchPos]);

  const cartSubtotal = useMemo(
    () => cart.reduce((s, item) => s + item.price * item.quantity, 0),
    [cart]
  );
  const numericDiscount = Math.max(0, Math.min(cartSubtotal, Number(discountPos) || 0));
  const cartTotal = Math.max(0, cartSubtotal - numericDiscount);

  const filteredMasterProducts = useMemo(() => {
    const q = searchProd.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, searchProd]);

  const filteredSales = useMemo(() => {
    if (reportMethod === "ALL") return sales;
    return sales.filter((s) => s.paymentMethod === reportMethod);
  }, [sales, reportMethod]);

  const weeklyTrend = useMemo(() => {
    const base = [1450000, 1890000, 1620000, 2150000, 2480000, 2940000];
    return [
      { day: "Sel", amount: base[0] },
      { day: "Rab", amount: base[1] },
      { day: "Kam", amount: base[2] },
      { day: "Jum", amount: base[3] },
      { day: "Sab", amount: base[4] },
      { day: "Min", amount: base[5] },
      { day: "Hari ini", amount: totalSalesAmount },
    ];
  }, [totalSalesAmount]);

  const maxTrend = Math.max(1, ...weeklyTrend.map((w) => w.amount));
  const weeklyTotal = useMemo(
    () => weeklyTrend.reduce((sum, pt) => sum + pt.amount, 0),
    [weeklyTrend]
  );

  const periodMultiplier = period === "30d" ? 18 : period === "7d" ? 6 : 1;
  const displayedPeriodSales =
    period === "today" ? totalSalesAmount : totalSalesAmount + weeklyTotal * (period === "30d" ? 3 : 1);
  const displayedPeriodTx = sales.length * periodMultiplier;

  const topProducts = useMemo(() => {
    const map = new Map<string, { qty: number; revenue: number }>();
    for (const s of sales) {
      for (const it of s.items) {
        const prev = map.get(it.productId) || { qty: 0, revenue: 0 };
        map.set(it.productId, {
          qty: prev.qty + it.quantity,
          revenue: prev.revenue + it.subtotal,
        });
      }
    }
    return products
      .map((p) => {
        const agg = map.get(p.id);
        return {
          ...p,
          soldQty: (agg?.qty || 0) * periodMultiplier,
          revenue: (agg?.revenue || 0) * periodMultiplier,
        };
      })
      .filter((p) => p.soldQty > 0)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [sales, products, periodMultiplier]);

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalQuery.trim();
    if (!q) return;
    setSearchProd(q);
    setActiveTab("produk");
    setGlobalQuery("");
  };

  // Cart handlers
  const addToCart = (prod: DemoProduct) => {
    if (prod.stock <= 0) {
      showToast(`Stok ${prod.name} habis — coba Restock di Pembelian Supplier!`);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === prod.id);
      if (existing) {
        if (existing.quantity >= prod.stock) {
          showToast(`Stok maksimal ${prod.name} tercapai (${prod.stock} ${prod.unit}).`);
          return prev;
        }
        return prev.map((i) =>
          i.productId === prod.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          unit: prod.unit,
          price: prod.sellPrice,
          quantity: 1,
        },
      ];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    const prod = products.find((p) => p.id === productId);
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.productId !== productId) return i;
          const next = i.quantity + delta;
          if (prod && next > prod.stock) return i;
          return { ...i, quantity: next };
        })
        .filter((i) => i.quantity > 0)
    );
  };

  const handleDemoCheckout = () => {
    if (cart.length === 0) return;
    const paid = paymentMethod === "CASH" ? Number(paidAmount || cartTotal) : cartTotal;
    if (paid < cartTotal) {
      showToast("Nominal bayar kurang dari total belanja.");
      return;
    }

    const inv = `DEMO-2026-${1001 + sales.length}`;
    const actor = role === "ADMIN" ? "Pemilik Demo" : "Kasir Demo";
    const newSale: DemoSale = {
      id: `sale_${Date.now()}`,
      invoiceNumber: inv,
      cashierName: actor,
      paymentMethod,
      totalAmount: cartTotal,
      paidAmount: paid,
      changeAmount: Math.max(0, paid - cartTotal),
      createdAt: "Baru saja",
      items: cart.map((c) => ({
        productId: c.productId,
        name: c.name,
        quantity: c.quantity,
        price: c.price,
        subtotal: c.price * c.quantity,
      })),
    };

    // Atomic local sandbox deduction
    setProducts((prev) =>
      prev.map((p) => {
        const line = cart.find((c) => c.productId === p.id);
        return line ? { ...p, stock: Math.max(0, p.stock - line.quantity) } : p;
      })
    );
    setSales((prev) => [newSale, ...prev]);
    setMovements((prev) => [
      ...cart.map((c) => ({
        id: `mov_${Date.now()}_${c.productId}`,
        productName: c.name,
        type: "OUT" as const,
        quantity: c.quantity,
        reason: `Penjualan ${inv}`,
        actor,
        createdAt: "Baru saja",
      })),
      ...prev,
    ]);
    setCart([]);
    setDiscountPos("0");
    setPaidAmount("");
    setLastReceipt(newSale);
    showToast(`Transaksi ${inv} berhasil! Stok & Dashboard langsung ter-update.`);
  };

  const handleAdjustStock = (prod: DemoProduct, delta: number) => {
    const nextStock = Math.max(0, prod.stock + delta);
    if (nextStock === prod.stock) return;
    setProducts((prev) =>
      prev.map((p) => (p.id === prod.id ? { ...p, stock: nextStock } : p))
    );
    setMovements((prev) => [
      {
        id: `adj_${Date.now()}`,
        productName: prod.name,
        type: delta > 0 ? "IN" : "OUT",
        quantity: Math.abs(delta),
        reason: delta > 0 ? "Penyesuaian stok (+) Demo" : "Penyesuaian stok (-) Demo",
        actor: role === "ADMIN" ? "Pemilik Demo" : "Kasir Demo",
        createdAt: "Baru saja",
      },
      ...prev,
    ]);
  };

  const handleQuickRestock = (prodId: string, qty: number, supplierName = "BANDAR TELUR (Demo)") => {
    const prod = products.find((p) => p.id === prodId);
    if (!prod || qty <= 0) return;
    setProducts((prev) =>
      prev.map((p) => (p.id === prodId ? { ...p, stock: p.stock + qty } : p))
    );
    setPurchases((prev) => [
      {
        id: `po_${Date.now()}`,
        supplierName,
        productName: prod.name,
        quantity: qty,
        unit: prod.unit,
        buyPrice: prod.buyPrice,
        totalAmount: prod.buyPrice * qty,
        createdAt: "Baru saja",
      },
      ...prev,
    ]);
    setMovements((prev) => [
      {
        id: `rst_${Date.now()}`,
        productName: prod.name,
        type: "IN",
        quantity: qty,
        reason: `Restock Supplier ${supplierName}`,
        actor: "Pemilik Demo",
        createdAt: "Baru saja",
      },
      ...prev,
    ]);
    showToast(`+${qty} ${prod.unit} "${prod.name}" berhasil masuk stok (simulasi).`);
  };

  const openProductModal = (prod?: DemoProduct) => {
    if (prod) {
      setEditingProd(prod);
      setNewProdName(prod.name);
      setNewProdCat(prod.category);
      setNewProdBuy(String(prod.buyPrice));
      setNewProdSell(String(prod.sellPrice));
      setNewProdStock(String(prod.stock));
    } else {
      setEditingProd(null);
      setNewProdName("");
      setNewProdCat("Beras");
      setNewProdBuy("50000");
      setNewProdSell("58000");
      setNewProdStock("10");
    }
    setNewProdOpen(true);
  };

  const handleAddDemoProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    if (editingProd) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProd.id
            ? {
                ...p,
                name: newProdName.trim(),
                category: newProdCat,
                buyPrice: Number(newProdBuy) || p.buyPrice,
                sellPrice: Number(newProdSell) || p.sellPrice,
                stock: Math.max(0, Number(newProdStock) || 0),
              }
            : p
        )
      );
      setNewProdOpen(false);
      showToast(`Produk demo "${newProdName.trim()}" berhasil diperbarui.`);
      return;
    }
    const item: DemoProduct = {
      id: `p_${Date.now()}`,
      name: newProdName.trim(),
      sku: `DM-${Math.floor(100 + Math.random() * 899)}`,
      category: newProdCat,
      unit: "pcs",
      buyPrice: Number(newProdBuy) || 10000,
      sellPrice: Number(newProdSell) || 12000,
      stock: Math.max(0, Number(newProdStock) || 0),
      minStock: 5,
      avgDailySales: 1.0,
    };
    setProducts((prev) => [item, ...prev]);
    setNewProdOpen(false);
    setNewProdName("");
    showToast(`Produk demo "${item.name}" berhasil ditambahkan di sandbox.`);
  };

  const handleDeleteDemoProduct = (prod: DemoProduct) => {
    setProducts((prev) => prev.filter((p) => p.id !== prod.id));
    setCart((prev) => prev.filter((c) => c.productId !== prod.id));
    showToast(`Produk demo "${prod.name}" dihapus dari sandbox.`);
  };

  const handleSubmitOpname = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === opnameProdId);
    const val = Math.max(0, Number(opnameQty) || 0);
    if (!prod) return;

    let nextStock = prod.stock;
    let deltaQty = val;
    if (opnameType === "IN") nextStock = prod.stock + val;
    else if (opnameType === "OUT") nextStock = Math.max(0, prod.stock - val);
    else {
      deltaQty = Math.abs(val - prod.stock);
      nextStock = val;
    }

    setProducts((prev) =>
      prev.map((p) => (p.id === prod.id ? { ...p, stock: nextStock } : p))
    );
    setMovements((prev) => [
      {
        id: `opn_${Date.now()}`,
        productName: prod.name,
        type: opnameType,
        quantity: deltaQty,
        reason: opnameReason.trim() || "Stok opname demo",
        actor: role === "ADMIN" ? "Pemilik Demo" : "Kasir Demo",
        createdAt: "Baru saja",
      },
      ...prev,
    ]);
    setOpnameOpen(false);
    showToast(`Mutasi stok "${prod.name}" dicatat (stok kini: ${nextStock} ${prod.unit}).`);
  };

  const handleAddDemoUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    setDemoUsers((prev) => [
      ...prev,
      {
        id: `u_${Date.now()}`,
        name: newUserName.trim(),
        username: newUserEmail.trim(),
        role: "KASIR",
        status: "ACTIVE",
      },
    ]);
    setAddUserOpen(false);
    setNewUserName("");
    setNewUserEmail("");
    showToast("Akun Kasir demo berhasil ditambahkan (tetap terkunci khusus 1 Pemilik).");
  };

  const handleExportDemoCsv = () => {
    const header = "No Struk,Waktu,Kasir,Metode,Total\n";
    const rows = sales
      .map(
        (s) =>
          `${s.invoiceNumber},"${s.createdAt}","${s.cashierName}",${s.paymentMethod},${s.totalAmount}`
      )
      .join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SembakoSmart_Demo_Laporan.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("File CSV laporan demo berhasil diunduh.");
  };

  // Dummy Demo Login Screen (identical UI/UX to real /sign-in, no Google login, any input or 1-click!)
  if (!isDemoLoggedIn) {
    const enterDemo = (chosenRole: DemoRole) => {
      setRole(chosenRole);
      setActiveTab(chosenRole === "ADMIN" ? "dashboard" : "kasir");
      setIsDemoLoggedIn(true);
      showToast(
        chosenRole === "ADMIN"
          ? "Masuk sebagai Pemilik Demo (akses penuh 8 modul)."
          : "Masuk sebagai Kasir Demo (akses terbatas RBAC)."
      );
    };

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

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#182230] flex flex-col">
      {/* Top Interactive Demo Sandbox Banner */}
      <div className="sticky top-0 z-40 bg-[#0F172A] text-white border-b border-white/10 px-4 py-2.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#16845B] text-white text-[10px] font-extrabold tracking-wider uppercase shrink-0">
              <Sparkles size={12} /> Mode Demo Sandbox
            </span>
            <span className="text-xs text-[#CBD5E1] hidden md:inline truncate">
              Simulasi interaktif tanpa login — data 100% terpisah dari database asli Toko Sembako Berkah Jaya.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Switch Role Live */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-white/10 border border-white/15">
              <button
                type="button"
                onClick={() => {
                  setRole("ADMIN");
                  showToast("Beralih ke tampilan Pemilik Toko (Akses Penuh 8 Modul).");
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                  role === "ADMIN"
                    ? "bg-[#16845B] text-white"
                    : "text-[#CBD5E1] hover:text-white"
                }`}
              >
                Pemilik (ADMIN)
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole("KASIR");
                  showToast("Beralih ke tampilan Kasir — lihat izin RBAC bekerja langsung!");
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                  role === "KASIR"
                    ? "bg-[#477CCE] text-white"
                    : "text-[#CBD5E1] hover:text-white"
                }`}
              >
                Kasir (KASIR)
              </button>
            </div>

            <button
              type="button"
              onClick={resetDemo}
              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold inline-flex items-center gap-1 transition"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Main App Shell */}
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-[252px] shrink-0 flex-col bg-white border-r border-[#E8EDF3] sticky top-[49px] h-[calc(100vh-49px)]">
          <div className="flex items-center gap-3 px-6 pt-6 pb-6">
            <div className="w-10 h-10 rounded-xl bg-[#16845B] text-white font-extrabold text-lg flex items-center justify-center shadow-sm">
              S
            </div>
            <div>
              <div className="text-[16px] font-extrabold text-[#182230] leading-tight">
                SembakoSmart
              </div>
              <div className="text-[11px] font-medium text-[#778397] mt-0.5">
                Toko Contoh (Demo)
              </div>
            </div>
          </div>

          <div className="px-4 flex-1 overflow-y-auto">
            <div className="px-3 mb-2.5 text-[10px] font-bold tracking-[0.12em] text-[#9AA4B2] uppercase">
              Menu Utama
            </div>
            <nav className="space-y-1">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveTab(item.key)}
                    className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] transition text-left ${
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
              onClick={() => {
                setIsDemoLoggedIn(false);
                setToast("");
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] text-xs font-bold transition"
            >
              <LogOut size={14} /> Keluar Akun (Demo)
            </button>

            <div className="text-center text-[10px] font-semibold tracking-[0.12em] text-[#9AA4B2]">
              SEMBAKOSMART · V1.0 (DEMO)
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#182230]/40"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 w-[260px] bg-white h-full flex flex-col shadow-2xl">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8EDF3]">
                <span className="font-extrabold text-sm text-[#182230]">
                  SembakoSmart Demo
                </span>
                <button type="button" onClick={() => setMobileMenuOpen(false)}>
                  <X size={18} />
                </button>
              </div>
              <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
                {visibleNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.key);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm ${
                        activeTab === item.key
                          ? "bg-[#E8F7EF] text-[#16845B] font-bold"
                          : "text-[#637083]"
                      }`}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Content Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-[49px] z-20 h-[70px] lg:h-[74px] bg-white/95 backdrop-blur-md border-b border-[#E8EDF3] px-4 md:px-7 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-[#E8EDF3] text-[#637083]"
              >
                <Menu size={18} />
              </button>
              <div className="text-[13px] flex items-center gap-2 truncate">
                <span className="text-[#9AA4B2] hidden sm:inline">SembakoSmart</span>
                <span className="text-[#CBD5E1] hidden sm:inline">/</span>
                <strong className="text-[#182230] font-bold truncate">{activeNavMeta.label}</strong>
              </div>
            </div>

            <div className="flex items-center gap-2.5 md:gap-4">
              <form
                onSubmit={handleGlobalSearch}
                className="hidden md:flex items-center gap-2 w-[230px] lg:w-[260px] h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] focus-within:border-[#16845B] focus-within:bg-white transition"
              >
                <Search size={15} className="text-[#9AA4B2] shrink-0" />
                <input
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

              {/* Notification Bell (matching original AppShell) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="relative w-10 h-10 rounded-xl border border-[#E8EDF3] bg-white hover:bg-[#F8FAFC] flex items-center justify-center text-[#637083] transition"
                  aria-label="Notifikasi stok"
                >
                  <Bell size={18} />
                  {lowStockProducts.length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#ED695F] ring-2 ring-white" />
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#E8EDF3] shadow-xl p-4 z-40">
                    <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3]">
                      <span className="text-xs font-bold text-[#182230]">
                        Peringatan Stok ({lowStockProducts.length})
                      </span>
                      <button type="button" onClick={() => setNotifOpen(false)}>
                        <X size={14} className="text-[#9AA4B2]" />
                      </button>
                    </div>
                    <div className="py-2 space-y-2 max-h-60 overflow-y-auto">
                      {lowStockProducts.length === 0 ? (
                        <p className="text-xs text-[#778397] py-4 text-center">Semua stok aman.</p>
                      ) : (
                        lowStockProducts.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setRestockProductId(item.id);
                              setActiveTab("pembelian");
                              setNotifOpen(false);
                            }}
                            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F6F8FB] transition text-left"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-[#FFF3DF] text-[#D18B24] flex items-center justify-center shrink-0">
                                <AlertTriangle size={14} />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate">{item.name}</p>
                                <p className="text-[11px] text-[#778397]">
                                  Stok: {item.stock} (Min: {item.minStock})
                                </p>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FEECEE] text-[#D6453D] shrink-0">
                              Menipis
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2.5 pl-1">
                <div className="hidden sm:block text-right leading-tight">
                  <div className="text-[13px] font-bold text-[#182230]">
                    {role === "ADMIN" ? "Pemilik Demo" : "Kasir Demo"}
                  </div>
                  <div className="text-[11px] font-semibold text-[#16845B]">
                    {role === "ADMIN" ? "Pemilik Toko" : "Kasir"}
                  </div>
                </div>
                <div className="w-9 h-9 rounded-full bg-[#16845B] text-white text-xs font-extrabold flex items-center justify-center">
                  {role === "ADMIN" ? "PM" : "KS"}
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 md:px-7 py-6 pb-24 lg:pb-8 space-y-5">
            {toast && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#E8F7EF] border border-[#16845B]/25 text-xs font-bold text-[#16845B]">
                <CheckCircle2 size={16} />
                <span>{toast}</span>
              </div>
            )}

            {/* Live RBAC Route Block Demo */}
            {isBlocked ? (
              <div className="max-w-lg mx-auto mt-10 bg-white rounded-2xl border border-[#E8EDF3] shadow-xs p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#FEECEE] text-[#D6453D] flex items-center justify-center mx-auto">
                  <ShieldAlert size={28} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#182230]">
                    Akses Modul Dibatasi (Demo RBAC)
                  </h2>
                  <p className="text-xs text-[#778397] mt-1.5 leading-relaxed">
                    Peran <strong>Kasir</strong> tidak memiliki izin membuka modul{" "}
                    <strong>&ldquo;{activeNavMeta.label}&rdquo;</strong>. Klik{" "}
                    <strong>Pemilik (ADMIN)</strong> di bar atas untuk mengatur sakelar izin atau kembali ke Kasir / POS.
                  </p>
                </div>
                <div className="flex justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("kasir")}
                    className="h-10 px-4 rounded-xl bg-[#16845B] text-white text-xs font-bold"
                  >
                    Buka Kasir / POS
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("ADMIN")}
                    className="h-10 px-4 rounded-xl border border-[#E8EDF3] text-xs font-bold text-[#182230]"
                  >
                    Switch ke Pemilik
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* 1. DASHBOARD (100% visual parity with original app/page.tsx) */}
                {activeTab === "dashboard" && (
                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <p className="text-[10px] font-extrabold tracking-[0.14em] text-[#16845B] uppercase">
                            Ringkasan Toko
                          </p>
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#E8F7EF] text-[#16845B] text-[10px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#16845B] animate-pulse" />
                            Sinkron otomatis · Multi-HP (Sandbox)
                          </span>
                        </div>
                        <h1 className="text-[26px] md:text-[28px] font-extrabold tracking-tight text-[#182230] leading-tight">
                          Selamat datang, {role === "ADMIN" ? "Pemilik Demo" : "Kasir Demo"}
                        </h1>
                        <p className="text-[13px] text-[#778397] mt-1">
                          Berikut kondisi simulasi Toko Contoh — 100% terpisah dari database asli Toko Sembako Berkah Jaya.
                        </p>
                      </div>

                      {/* Period Switcher (identical to original Dashboard) */}
                      <div className="inline-flex items-center p-1 bg-white border border-[#E8EDF3] rounded-xl shadow-2xs self-start md:self-auto">
                        {(
                          [
                            { key: "today", label: "Hari ini" },
                            { key: "7d", label: "7 hari" },
                            { key: "30d", label: "30 hari" },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.key}
                            type="button"
                            onClick={() => setPeriod(tab.key)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                              period === tab.key
                                ? "bg-[#16845B] text-white shadow-xs"
                                : "text-[#778397] hover:text-[#182230]"
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                      <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-[11px] font-bold tracking-wider uppercase text-[#778397]">Total Penjualan</span>
                          <div className="w-9 h-9 rounded-xl bg-[#E8F7EF] text-[#16845B] flex items-center justify-center shrink-0"><BarChart2 size={18} /></div>
                        </div>
                        <div className="mt-3 text-[24px] font-extrabold tracking-tight">{formatRupiah(displayedPeriodSales)}</div>
                        <p className="mt-2 text-xs font-medium text-[#778397]">Dari {displayedPeriodTx} transaksi tercatat</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("kasir")}
                        className="text-left bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs hover:border-[#477CCE]/50 transition"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-[11px] font-bold tracking-wider uppercase text-[#778397]">Transaksi</span>
                          <div className="w-9 h-9 rounded-xl bg-[#EAF1FF] text-[#477CCE] flex items-center justify-center shrink-0"><Receipt size={18} /></div>
                        </div>
                        <div className="mt-3 text-[24px] font-extrabold tracking-tight">{displayedPeriodTx}</div>
                        <p className="mt-2 text-xs font-semibold text-[#16845B]">Tercatat di sistem POS →</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("pembelian")}
                        className="text-left bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs hover:border-[#ED695F]/50 transition"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-[11px] font-bold tracking-wider uppercase text-[#778397]">Stok Kritis / Habis</span>
                          <div className="w-9 h-9 rounded-xl bg-[#FEECEE] text-[#ED695F] flex items-center justify-center shrink-0"><Archive size={18} /></div>
                        </div>
                        <div className="mt-3 text-[24px] font-extrabold tracking-tight">{lowStockProducts.length}</div>
                        <p className="mt-2 text-xs font-semibold text-[#D6453D]">Perlu input stok masuk / restock</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("produk")}
                        className="text-left bg-white p-5 rounded-2xl border border-[#E8EDF3] shadow-2xs hover:border-[#8C62CF]/50 transition"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-[11px] font-bold tracking-wider uppercase text-[#778397]">Produk Terdaftar</span>
                          <div className="w-9 h-9 rounded-xl bg-[#F2EAFF] text-[#8C62CF] flex items-center justify-center shrink-0"><Box size={18} /></div>
                        </div>
                        <div className="mt-3 text-[24px] font-extrabold tracking-tight">{products.length}</div>
                        <p className="mt-2 text-xs font-medium text-[#778397]">{categories.length - 1} kategori produk</p>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      <div className="lg:col-span-7 xl:col-span-8 bg-white p-6 rounded-2xl border border-[#E8EDF3] shadow-2xs">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h2 className="text-[15px] font-bold text-[#182230]">Tren penjualan</h2>
                            <p className="text-xs text-[#778397] mt-0.5">Performa 7 hari terakhir</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("laporan")}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#16845B] hover:underline shrink-0"
                          >
                            Lihat laporan <ArrowRight size={14} />
                          </button>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <span className="text-2xl font-extrabold tracking-tight text-[#182230]">
                            Rp {(weeklyTotal / 1_000_000).toFixed(2).replace(".", ",")} jt
                          </span>
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E8F7EF] text-[#16845B]">
                            Total 7 hari terakhir
                          </span>
                        </div>

                        <div className="mt-6 h-[180px] flex items-end justify-between gap-3 border-b border-[#E8EDF3] pb-2">
                          {weeklyTrend.map((pt, idx) => {
                            const h = Math.max(12, Math.round((pt.amount / maxTrend) * 100));
                            const isToday = idx === weeklyTrend.length - 1;
                            return (
                              <div key={pt.day} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5">
                                <span className="text-[10px] font-semibold text-[#778397]">
                                  {(pt.amount / 1_000_000).toFixed(1)}jt
                                </span>
                                <div className="w-full max-w-[30px] h-[135px] flex items-end">
                                  <div
                                    style={{ height: `${h}%` }}
                                    className={`w-full rounded-t-md ${isToday ? "bg-[#16845B]" : "bg-[#239C6D]/80"}`}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex justify-between gap-3 mt-2.5 text-[11px] font-semibold text-[#778397]">
                          {weeklyTrend.map((pt, idx) => (
                            <div key={pt.day} className="flex-1 text-center">
                              <span className={idx === weeklyTrend.length - 1 ? "px-2 py-0.5 rounded bg-[#16845B] text-white" : ""}>
                                {pt.day}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="lg:col-span-5 xl:col-span-4 bg-white p-6 rounded-2xl border border-[#E8EDF3] shadow-2xs flex flex-col">
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div>
                            <h2 className="text-[15px] font-bold text-[#182230]">Peringatan stok</h2>
                            <p className="text-xs text-[#778397] mt-0.5">Produk perlu perhatian / restock</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("stok")}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#16845B] hover:underline shrink-0"
                          >
                            Lihat semua <ArrowRight size={14} />
                          </button>
                        </div>
                        <div className="space-y-3 flex-1">
                          {lowStockProducts.slice(0, 4).map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAFBFD] border border-[#EDF1F6]"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-[#FEECEE] text-[#D6453D] text-xs font-extrabold flex items-center justify-center shrink-0">
                                  {getInitials(p.name)}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-[13px] font-bold truncate">{p.name}</p>
                                  <p className="text-[11px] text-[#778397] mt-0.5">
                                    Tersisa {p.stock} {p.unit}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleQuickRestock(p.id, 10)}
                                className="px-2.5 py-1 rounded-full bg-[#FEECEE] hover:bg-[#16845B] text-[#D6453D] hover:text-white text-[11px] font-bold transition shrink-0"
                              >
                                +10 Restock
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Produk Terlaris Table (identical to original Dashboard) */}
                    <div className="bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs overflow-hidden">
                      <div className="px-6 py-5 border-b border-[#E8EDF3] flex items-center justify-between gap-3">
                        <div>
                          <h2 className="text-[15px] font-bold text-[#182230]">Produk terlaris</h2>
                          <p className="text-xs text-[#778397] mt-0.5">
                            Berdasarkan transaksi penjualan tercatat pada periode terpilih
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab("produk")}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#16845B] hover:underline shrink-0"
                        >
                          Lihat produk <ArrowRight size={14} />
                        </button>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#E8EDF3] text-[11px] font-bold tracking-wider text-[#9AA4B2] uppercase">
                              <th className="px-6 py-3.5">Produk</th>
                              <th className="px-6 py-3.5">Kategori</th>
                              <th className="px-6 py-3.5">Terjual</th>
                              <th className="px-6 py-3.5">Pendapatan</th>
                              <th className="px-6 py-3.5">Stok</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F0F3F7] text-[13px]">
                            {topProducts.map((item, idx) => {
                              const status = getProductStatus(item.stock, item.minStock);
                              return (
                                <tr key={item.id} className="hover:bg-[#FAFBFD]">
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                      <span className="w-7 h-7 rounded-lg bg-[#F1F5F9] text-[#64748B] text-xs font-bold flex items-center justify-center shrink-0">
                                        {idx + 1}
                                      </span>
                                      <span className="font-bold text-[#182230]">{item.name}</span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-[#778397]">{item.category}</td>
                                  <td className="px-6 py-4 font-semibold">{item.soldQty} {item.unit}</td>
                                  <td className="px-6 py-4 font-bold">{formatRupiah(item.revenue)}</td>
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
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. KASIR / POS */}
                {activeTab === "kasir" && (
                  <div className="space-y-5">
                    <div>
                      <p className="text-[10px] font-extrabold tracking-[0.14em] text-[#16845B] uppercase mb-1">
                        Transaksi Baru
                      </p>
                      <h1 className="text-[26px] font-extrabold tracking-tight text-[#182230] leading-tight">
                        Kasir / POS
                      </h1>
                      <p className="text-[13px] text-[#778397] mt-1">
                        Pilih produk yang tersedia, hitung total, dan simpan transaksi demo secara instan.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                    <div className="xl:col-span-8 space-y-4">
                      <div className="bg-white p-4 rounded-2xl border border-[#E8EDF3] space-y-3">
                        <div className="flex items-center gap-2 px-3 h-10 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3]">
                          <Search size={16} className="text-[#9AA4B2]" />
                          <input
                            type="text"
                            value={searchPos}
                            onChange={(e) => setSearchPos(e.target.value)}
                            placeholder="Cari nama barang atau SKU..."
                            className="w-full bg-transparent text-sm focus:outline-none"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {categories.map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setCatPos(cat)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                                catPos === cat
                                  ? "bg-[#16845B] text-white"
                                  : "bg-[#F1F5F9] text-[#637083] hover:text-[#182230]"
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                        {filteredPosProducts.map((prod) => {
                          const status = getProductStatus(prod.stock, prod.minStock);
                          return (
                            <button
                              key={prod.id}
                              type="button"
                              onClick={() => addToCart(prod)}
                              className="text-left bg-white p-4 rounded-2xl border border-[#E8EDF3] hover:border-[#16845B] shadow-2xs transition flex flex-col justify-between gap-3"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="w-10 h-10 rounded-xl bg-[#E8F7EF] text-[#16845B] text-xs font-extrabold flex items-center justify-center shrink-0">
                                  {getInitials(prod.name)}
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    status === "Aman"
                                      ? "bg-[#E8F7EF] text-[#16845B]"
                                      : "bg-[#FEECEE] text-[#D6453D]"
                                  }`}
                                >
                                  Stok: {prod.stock} {prod.unit}
                                </span>
                              </div>
                              <div>
                                <p className="text-xs font-bold text-[#182230] line-clamp-2">{prod.name}</p>
                                <p className="text-[11px] text-[#778397] mt-0.5">{prod.category}</p>
                              </div>
                              <div className="flex items-center justify-between pt-2 border-t border-[#F0F3F7]">
                                <span className="text-sm font-extrabold text-[#16845B]">
                                  {formatRupiah(prod.sellPrice)}
                                </span>
                                <span className="w-7 h-7 rounded-lg bg-[#E8F7EF] text-[#16845B] flex items-center justify-center">
                                  <Plus size={14} />
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sticky Cart */}
                    <div className="xl:col-span-4 bg-white p-5 rounded-2xl border border-[#E8EDF3] space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3]">
                        <div>
                          <h2 className="text-sm font-extrabold">Keranjang Demo</h2>
                          <p className="text-[11px] text-[#778397]">{cart.length} jenis produk dipilih</p>
                        </div>
                        {cart.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setCart([])}
                            className="text-xs font-bold text-[#DC2626]"
                          >
                            Kosongkan
                          </button>
                        )}
                      </div>

                      {cart.length === 0 ? (
                        <p className="py-10 text-center text-xs text-[#9AA4B2]">
                          Klik produk di sebelah kiri untuk mencoba transaksi Kasir POS.
                        </p>
                      ) : (
                        <div className="space-y-2.5 max-h-[260px] overflow-y-auto">
                          {cart.map((item) => (
                            <div
                              key={item.productId}
                              className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F8FAFC]"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate">{item.name}</p>
                                <p className="text-[11px] text-[#778397]">
                                  {formatRupiah(item.price)} × {item.quantity}
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.productId, -1)}
                                  className="w-6 h-6 rounded-md border border-[#E2E8F0] bg-white flex items-center justify-center"
                                >
                                  <Minus size={12} />
                                </button>
                                <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.productId, 1)}
                                  className="w-6 h-6 rounded-md border border-[#E2E8F0] bg-white flex items-center justify-center"
                                >
                                  <Plus size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.productId, -item.quantity)}
                                  className="w-6 h-6 rounded-md text-[#DC2626] flex items-center justify-center"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="space-y-3 pt-3 border-t border-[#E8EDF3]">
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { k: "CASH", label: "Tunai", icon: Banknote },
                              { k: "QRIS", label: "QRIS", icon: QrCode },
                              { k: "DEBIT", label: "Debit", icon: CreditCard },
                            ] as const
                          ).map((m) => {
                            const Icon = m.icon;
                            return (
                              <button
                                key={m.k}
                                type="button"
                                onClick={() => setPaymentMethod(m.k)}
                                className={`py-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 ${
                                  paymentMethod === m.k
                                    ? "bg-[#E8F7EF] border-[#16845B] text-[#16845B]"
                                    : "border-[#E8EDF3] text-[#637083]"
                                }`}
                              >
                                <Icon size={15} />
                                {m.label}
                              </button>
                            );
                          })}
                        </div>

                        {cartSubtotal > 0 && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs text-[#778397]">
                              <span>Subtotal</span>
                              <span className="font-semibold text-[#182230]">{formatRupiah(cartSubtotal)}</span>
                            </div>
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="text-[#778397]">Diskon (Rp)</span>
                              <input
                                type="number"
                                min={0}
                                value={discountPos}
                                onChange={(e) => setDiscountPos(e.target.value)}
                                className="w-28 h-8 px-2 rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] text-right font-bold"
                              />
                            </div>
                          </div>
                        )}

                        {paymentMethod === "CASH" && cartTotal > 0 && (
                          <div>
                            <label className="block text-[11px] font-bold text-[#637083] mb-1">
                              Uang Diterima (kosongkan = uang pas)
                            </label>
                            <input
                              type="number"
                              value={paidAmount}
                              onChange={(e) => setPaidAmount(e.target.value)}
                              placeholder={String(cartTotal)}
                              className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm font-bold"
                            />
                            <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                              {[
                                { label: "Uang Pas", val: cartTotal },
                                { label: "+Rp 50rb", val: Math.ceil(cartTotal / 50000) * 50000 },
                                { label: "+Rp 100rb", val: Math.ceil(cartTotal / 100000) * 100000 },
                              ].map((q) => (
                                <button
                                  key={q.label}
                                  type="button"
                                  onClick={() => setPaidAmount(String(q.val))}
                                  className="py-1 rounded-lg bg-[#F1F5F9] hover:bg-[#E8F7EF] hover:text-[#16845B] text-[10px] font-bold"
                                >
                                  {q.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between text-base font-extrabold">
                          <span>Total</span>
                          <span className="text-[#16845B]">{formatRupiah(cartTotal)}</span>
                        </div>

                        <button
                          type="button"
                          disabled={cart.length === 0}
                          onClick={handleDemoCheckout}
                          className="w-full h-11 rounded-xl bg-[#16845B] hover:bg-[#116E4B] disabled:opacity-40 text-white text-xs font-bold transition"
                        >
                          Selesaikan Transaksi Demo
                        </button>
                      </div>
                    </div>
                  </div>
                  </div>
                )}

                {/* 3. DATA PRODUK */}
                {activeTab === "produk" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h1 className="text-2xl font-extrabold">Data Produk (Demo)</h1>
                        <p className="text-xs text-[#778397]">Bebas tambah, edit, atau hapus produk — hanya di sandbox browser Anda</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openProductModal()}
                        className="h-10 px-4 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Plus size={15} /> Tambah Produk Demo
                      </button>
                    </div>
                    <div className="bg-white p-3.5 rounded-2xl border border-[#E8EDF3] flex items-center gap-2">
                      <Search size={16} className="text-[#9AA4B2]" />
                      <input
                        type="text"
                        value={searchProd}
                        onChange={(e) => setSearchProd(e.target.value)}
                        placeholder="Cari nama produk, SKU, atau kategori..."
                        className="w-full text-sm focus:outline-none"
                      />
                    </div>
                    <div className="bg-white rounded-2xl border border-[#E8EDF3] overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[13px]">
                        <thead>
                          <tr className="border-b border-[#E8EDF3] text-[11px] font-bold text-[#9AA4B2] uppercase">
                            <th className="px-5 py-3.5">Produk</th>
                            <th className="px-5 py-3.5">SKU</th>
                            <th className="px-5 py-3.5">Kategori</th>
                            <th className="px-5 py-3.5">Harga Beli</th>
                            <th className="px-5 py-3.5">Harga Jual</th>
                            <th className="px-5 py-3.5">Stok</th>
                            <th className="px-5 py-3.5 text-center">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F0F3F7]">
                          {filteredMasterProducts.map((p) => (
                            <tr key={p.id} className="hover:bg-[#FAFBFD]">
                              <td className="px-5 py-3.5 font-bold">{p.name}</td>
                              <td className="px-5 py-3.5 font-mono text-xs text-[#778397]">{p.sku}</td>
                              <td className="px-5 py-3.5 text-[#637083]">{p.category}</td>
                              <td className="px-5 py-3.5 text-[#637083]">{formatRupiah(p.buyPrice)}</td>
                              <td className="px-5 py-3.5 font-bold text-[#16845B]">{formatRupiah(p.sellPrice)}</td>
                              <td className="px-5 py-3.5 font-semibold">
                                {p.stock} {p.unit}
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openProductModal(p)}
                                    className="w-8 h-8 rounded-lg border border-[#E8EDF3] hover:border-[#16845B] hover:text-[#16845B] text-[#637083] flex items-center justify-center"
                                    title="Edit produk demo"
                                  >
                                    <Pencil size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteDemoProduct(p)}
                                    className="w-8 h-8 rounded-lg border border-[#E8EDF3] hover:border-[#DC2626] hover:text-[#DC2626] text-[#637083] flex items-center justify-center"
                                    title="Hapus produk demo"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 4. PREDIKSI STOK */}
                {activeTab === "prediksi" && (
                  <div className="space-y-4">
                    <div>
                      <h1 className="text-2xl font-extrabold">Prediksi Kebutuhan Stok 7 Hari</h1>
                      <p className="text-xs text-[#778397]">Analisis rata-rata penjualan harian & safety stock 3 hari (simulasi)</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {products.slice(0, 6).map((p) => {
                        const needed7d = Math.ceil(p.avgDailySales * 7 + p.avgDailySales * 3);
                        const recommend = Math.max(0, needed7d - p.stock);
                        return (
                          <div key={p.id} className="bg-white p-5 rounded-2xl border border-[#E8EDF3] space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-sm font-extrabold">{p.name}</p>
                                <p className="text-xs text-[#778397]">{p.category}</p>
                              </div>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  recommend > 0
                                    ? "bg-[#FEECEE] text-[#D6453D]"
                                    : "bg-[#E8F7EF] text-[#16845B]"
                                }`}
                              >
                                {recommend > 0 ? "Prioritas Restock" : "Stok Aman"}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center bg-[#F8FAFC] p-3 rounded-xl">
                              <div>
                                <div className="text-[10px] text-[#778397]">Stok Kini</div>
                                <div className="text-sm font-extrabold">{p.stock}</div>
                              </div>
                              <div>
                                <div className="text-[10px] text-[#778397]">Rata-rata/hr</div>
                                <div className="text-sm font-extrabold">{p.avgDailySales}</div>
                              </div>
                              <div>
                                <div className="text-[10px] text-[#778397]">Saran Beli</div>
                                <div className="text-sm font-extrabold text-[#16845B]">+{recommend}</div>
                              </div>
                            </div>
                            {recommend > 0 && (
                              <button
                                type="button"
                                onClick={() => handleQuickRestock(p.id, recommend)}
                                className="w-full h-9 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold"
                              >
                                Restock Sekarang (+{recommend} {p.unit})
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 5. MANAJEMEN STOK */}
                {activeTab === "stok" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h1 className="text-2xl font-extrabold">Manajemen Stok &amp; Mutasi</h1>
                        <p className="text-xs text-[#778397]">Penyesuaian stok cepat, stok opname &amp; riwayat keluar-masuk barang</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setOpnameOpen(true)}
                          className="h-10 px-4 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <SlidersHorizontal size={14} /> Catat Mutasi / Opname
                        </button>
                        <div className="inline-flex p-1 bg-white border border-[#E8EDF3] rounded-xl">
                          <button
                            type="button"
                            onClick={() => setStockView("STOCK")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                              stockView === "STOCK" ? "bg-[#16845B] text-white" : "text-[#637083]"
                            }`}
                          >
                            Daftar Stok ({products.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setStockView("HISTORY")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                              stockView === "HISTORY" ? "bg-[#16845B] text-white" : "text-[#637083]"
                            }`}
                          >
                            Riwayat Mutasi ({movements.length})
                          </button>
                        </div>
                      </div>
                    </div>

                    {stockView === "STOCK" ? (
                      <div className="bg-white rounded-2xl border border-[#E8EDF3] overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[13px]">
                          <thead>
                            <tr className="border-b border-[#E8EDF3] text-[11px] font-bold text-[#9AA4B2] uppercase">
                              <th className="px-5 py-3.5">Produk</th>
                              <th className="px-5 py-3.5">Stok</th>
                              <th className="px-5 py-3.5">Min. Stok</th>
                              <th className="px-5 py-3.5 text-center">Penyesuaian Cepat</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F0F3F7]">
                            {products.map((p) => (
                              <tr key={p.id}>
                                <td className="px-5 py-3.5 font-bold">{p.name}</td>
                                <td className="px-5 py-3.5 font-extrabold text-[#16845B]">
                                  {p.stock} {p.unit}
                                </td>
                                <td className="px-5 py-3.5 text-[#778397]">{p.minStock} {p.unit}</td>
                                <td className="px-5 py-3.5">
                                  <div className="flex items-center justify-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleAdjustStock(p, -1)}
                                      className="w-8 h-8 rounded-lg border border-[#E8EDF3] flex items-center justify-center hover:border-[#DC2626]"
                                    >
                                      <Minus size={14} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleAdjustStock(p, 1)}
                                      className="w-8 h-8 rounded-lg border border-[#E8EDF3] flex items-center justify-center hover:border-[#16845B]"
                                    >
                                      <Plus size={14} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="bg-white rounded-2xl border border-[#E8EDF3] divide-y divide-[#F0F3F7]">
                        {movements.map((m) => (
                          <div key={m.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-xs font-bold">{m.productName}</p>
                              <p className="text-[11px] text-[#778397]">
                                {m.reason} · oleh {m.actor} · {m.createdAt}
                              </p>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                                m.type === "IN"
                                  ? "bg-[#E8F7EF] text-[#16845B]"
                                  : "bg-[#FEECEE] text-[#D6453D]"
                              }`}
                            >
                              {m.type === "IN" ? `+${m.quantity}` : `-${m.quantity}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 6. PEMBELIAN SUPPLIER */}
                {activeTab === "pembelian" && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E8EDF3] space-y-4">
                      <div>
                        <h1 className="text-xl font-extrabold">Input Pembelian Supplier</h1>
                        <p className="text-xs text-[#778397]">Simulasi kulakan barang masuk &amp; update stok otomatis</p>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold mb-1">Nama Supplier</label>
                          <input
                            type="text"
                            value={restockSupplier}
                            onChange={(e) => setRestockSupplier(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1">Pilih Produk</label>
                          <select
                            value={restockProductId}
                            onChange={(e) => setRestockProductId(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                          >
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} (Stok: {p.stock} {p.unit})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1">Jumlah Restock Masuk</label>
                          <input
                            type="number"
                            min={1}
                            value={restockQty}
                            onChange={(e) => setRestockQty(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickRestock(
                              restockProductId,
                              Number(restockQty) || 1,
                              restockSupplier.trim() || "Supplier Demo"
                            )
                          }
                          className="w-full h-11 px-5 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold"
                        >
                          Simpan Barang Masuk (Simulasi)
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E8EDF3] overflow-hidden">
                      <div className="px-5 py-4 border-b border-[#E8EDF3]">
                        <h2 className="text-sm font-extrabold">Riwayat Pembelian Supplier ({purchases.length})</h2>
                      </div>
                      <div className="divide-y divide-[#F0F3F7]">
                        {purchases.map((po) => (
                          <div key={po.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-xs font-bold">{po.productName} (+{po.quantity} {po.unit})</p>
                              <p className="text-[11px] text-[#778397]">{po.supplierName} · {po.createdAt}</p>
                            </div>
                            <span className="text-xs font-extrabold text-[#16845B]">
                              {formatRupiah(po.totalAmount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. LAPORAN PENJUALAN */}
                {activeTab === "laporan" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h1 className="text-2xl font-extrabold">Laporan Penjualan (Demo)</h1>
                        <p className="text-xs text-[#778397]">Filter metode bayar, lihat detail struk &amp; ekspor CSV siap Excel</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex p-1 bg-white border border-[#E8EDF3] rounded-xl">
                          {(["ALL", "CASH", "QRIS", "DEBIT"] as const).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setReportMethod(m)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                reportMethod === m ? "bg-[#16845B] text-white" : "text-[#637083]"
                              }`}
                            >
                              {m === "ALL" ? "Semua" : m}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={handleExportDemoCsv}
                          className="h-10 px-4 rounded-xl bg-[#16845B] text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <Download size={14} /> Ekspor CSV
                        </button>
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-[#E8EDF3] overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[13px]">
                        <thead>
                          <tr className="border-b border-[#E8EDF3] text-[11px] font-bold text-[#9AA4B2] uppercase">
                            <th className="px-5 py-3.5">No. Struk</th>
                            <th className="px-5 py-3.5">Waktu</th>
                            <th className="px-5 py-3.5">Operator</th>
                            <th className="px-5 py-3.5">Metode</th>
                            <th className="px-5 py-3.5 text-right">Total</th>
                            <th className="px-5 py-3.5 text-center">Struk</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F0F3F7]">
                          {filteredSales.map((s) => (
                            <tr key={s.id} className="hover:bg-[#FAFBFD]">
                              <td className="px-5 py-3.5 font-mono text-xs font-bold">{s.invoiceNumber}</td>
                              <td className="px-5 py-3.5 text-[#778397]">{s.createdAt}</td>
                              <td className="px-5 py-3.5">{s.cashierName}</td>
                              <td className="px-5 py-3.5">
                                <span className="px-2 py-0.5 rounded-full bg-[#E8F7EF] text-[#16845B] text-[11px] font-bold">
                                  {s.paymentMethod}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-right font-extrabold">{formatRupiah(s.totalAmount)}</td>
                              <td className="px-5 py-3.5 text-center">
                                <button
                                  type="button"
                                  onClick={() => setLastReceipt(s)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E8EDF3] hover:border-[#16845B] text-xs font-bold text-[#16845B]"
                                >
                                  <Eye size={13} /> Lihat
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 8. PENGGUNA & HAK AKSES (LIVE RBAC DEMO) */}
                {activeTab === "pengguna" && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h1 className="text-2xl font-extrabold">Pengguna &amp; Hak Akses (Demo RBAC)</h1>
                        <p className="text-xs text-[#778397] mt-1">
                          Matikan/nyalakan sakelar Kasir di bawah, lalu klik <strong>Kasir (KASIR)</strong> di bar atas untuk menguji langsung penegakan izin!
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAddUserOpen(true)}
                        className="h-10 px-4 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <UserPlus size={14} /> Tambah Akun Kasir Demo
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] border-l-4 border-l-[#16845B] flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-extrabold text-[#16845B] uppercase">Khusus 1 Pemilik</span>
                          <h2 className="text-base font-extrabold mt-0.5">Pemilik Utama (ADMIN)</h2>
                          <p className="text-xs text-[#778397] mt-0.5">Kontrol penuh &amp; persetujuan akun karyawan baru.</p>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F7EF] text-[#16845B] text-[11px] font-bold">
                          <ShieldCheck size={12} /> 1/1 Aktif
                        </span>
                      </div>
                      <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] border-l-4 border-l-[#477CCE] flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-extrabold text-[#477CCE] uppercase">Karyawan Toko</span>
                          <h2 className="text-base font-extrabold mt-0.5">Kasir (KASIR)</h2>
                          <p className="text-xs text-[#778397] mt-0.5">Akses terbatas sesuai sakelar Pemilik.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setKasirEnabled((v) => !v)}
                          className={`w-11 h-6 rounded-full p-0.5 transition ${
                            kasirEnabled ? "bg-[#16845B]" : "bg-[#CBD5E1]"
                          }`}
                        >
                          <span
                            className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                              kasirEnabled ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                      <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs overflow-hidden">
                        <div className="px-6 py-4 border-b border-[#E8EDF3] flex items-center justify-between">
                          <div>
                            <h2 className="text-[15px] font-bold">Hak akses per peran</h2>
                            <p className="text-xs text-[#778397]">Klik sakelar untuk mengubah izin Kasir secara live</p>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F7EF] text-[#16845B] text-[11px] font-bold">
                            <Check size={12} /> Aktif langsung
                          </span>
                        </div>
                        <table className="w-full text-left border-collapse text-[13px]">
                          <thead>
                            <tr className="border-b border-[#E8EDF3] text-[11px] font-bold text-[#9AA4B2] uppercase">
                              <th className="px-6 py-3.5">Modul Aplikasi</th>
                              <th className="px-6 py-3.5 text-center">Pemilik</th>
                              <th className="px-6 py-3.5 text-center">Izin Kasir</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F0F3F7]">
                            {NAV_ITEMS.filter((n) => !n.adminOnly).map((mod) => {
                              const Icon = mod.icon;
                              const allowed = kasirEnabled && Boolean(kasirPerms[mod.key]);
                              return (
                                <tr key={mod.key}>
                                  <td className="px-6 py-3.5 font-semibold flex items-center gap-3">
                                    <Icon size={16} className="text-[#778397]" />
                                    {mod.label}
                                  </td>
                                  <td className="px-6 py-3.5 text-center">
                                    <span className="inline-flex w-6 h-6 rounded-full bg-[#E8F7EF] text-[#16845B] items-center justify-center">
                                      <Check size={13} />
                                    </span>
                                  </td>
                                  <td className="px-6 py-3.5 text-center">
                                    <button
                                      type="button"
                                      disabled={!kasirEnabled}
                                      onClick={() =>
                                        setKasirPerms((prev) => ({
                                          ...prev,
                                          [mod.key]: !prev[mod.key],
                                        }))
                                      }
                                      className={`w-10 h-6 rounded-full p-0.5 transition disabled:opacity-40 ${
                                        allowed ? "bg-[#16845B]" : "bg-[#E2E8F0]"
                                      }`}
                                    >
                                      <span
                                        className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                                          allowed ? "translate-x-4" : "translate-x-0"
                                        }`}
                                      />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-[#E8EDF3] shadow-2xs space-y-5">
                        <div>
                          <p className="text-[10px] font-extrabold tracking-widest text-[#9AA4B2] uppercase">
                            Keamanan Akses
                          </p>
                          <h2 className="text-[15px] font-bold text-[#182230] mt-1">Aturan peran</h2>
                        </div>
                        <div className="space-y-4">
                          {[
                            { num: "01", title: "Pemilik (1/1)", desc: "Dapat mengakses seluruh modul, laporan, persetujuan akun, dan hak akses." },
                            { num: "02", title: "Kasir", desc: "Tidak dapat mengubah peran atau membuka modul tanpa izin Pemilik." },
                            { num: "03", title: "Isolasi Sandbox", desc: "Mode demo ini terpisah 100% dari database produksi Toko Berkah Jaya." },
                          ].map((rule) => (
                            <div key={rule.num} className="flex items-start gap-3">
                              <span className="w-7 h-7 rounded-lg bg-[#F1F5F9] text-[#64748B] text-[11px] font-bold flex items-center justify-center shrink-0">
                                {rule.num}
                              </span>
                              <div>
                                <h3 className="text-xs font-bold text-[#182230]">{rule.title}</h3>
                                <p className="text-xs text-[#778397] mt-0.5 leading-relaxed">{rule.desc}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Daftar Akun Demo */}
                    <div className="bg-white rounded-2xl border border-[#E8EDF3] overflow-hidden">
                      <div className="px-6 py-4 border-b border-[#E8EDF3]">
                        <h2 className="text-sm font-extrabold">Daftar Akun Terdaftar (Simulasi 1 Pemilik + N Kasir)</h2>
                      </div>
                      <div className="divide-y divide-[#F0F3F7]">
                        {demoUsers.map((u) => (
                          <div key={u.id} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-xs font-bold">{u.name}</p>
                              <p className="text-[11px] font-mono text-[#778397]">{u.username}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  u.role === "ADMIN"
                                    ? "bg-[#E8F7EF] text-[#16845B]"
                                    : "bg-[#EAF1FF] text-[#477CCE]"
                                }`}
                              >
                                {u.role === "ADMIN" ? "Pemilik Utama (1/1)" : "Kasir (KASIR)"}
                              </span>
                              {u.role !== "ADMIN" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDemoUsers((prev) => prev.filter((x) => x.id !== u.id));
                                    showToast(`Akun kasir demo "${u.name}" dihapus.`);
                                  }}
                                  className="px-2 py-1 rounded-lg border border-[#FEE2E2] text-[#DC2626] text-[11px] font-bold"
                                >
                                  Hapus
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E8EDF3] px-2 py-1.5 grid grid-cols-5 gap-1">
        {visibleNav.slice(0, 4).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key)}
              className={`flex flex-col items-center py-1.5 rounded-xl text-[11px] font-semibold ${
                activeTab === item.key ? "text-[#16845B] bg-[#E8F7EF]" : "text-[#778397]"
              }`}
            >
              <Icon size={18} />
              <span className="mt-0.5 truncate">{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center py-1.5 rounded-xl text-[11px] font-semibold text-[#778397]"
        >
          <Menu size={18} />
          <span className="mt-0.5">Lainnya</span>
        </button>
      </nav>

      {/* Demo Receipt Modal */}
      {lastReceipt && (
        <div className="fixed inset-0 z-50 bg-[#182230]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="text-center border-b border-dashed border-[#CBD5E1] pb-3">
              <div className="w-10 h-10 rounded-full bg-[#E8F7EF] text-[#16845B] flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 size={20} />
              </div>
              <h3 className="text-sm font-extrabold">Struk Demo Berhasil Dibuat</h3>
              <p className="text-[11px] font-mono text-[#778397]">{lastReceipt.invoiceNumber}</p>
            </div>
            <div className="space-y-1.5 text-xs">
              {lastReceipt.items.map((it) => (
                <div key={it.productId} className="flex justify-between">
                  <span>{it.name} ×{it.quantity}</span>
                  <span className="font-bold">{formatRupiah(it.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-dashed border-[#CBD5E1] pt-3 space-y-1 text-xs">
              <div className="flex justify-between font-extrabold text-sm">
                <span>Total ({lastReceipt.paymentMethod})</span>
                <span className="text-[#16845B]">{formatRupiah(lastReceipt.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-[#778397]">
                <span>Bayar / Kembali</span>
                <span>
                  {formatRupiah(lastReceipt.paidAmount)} / {formatRupiah(lastReceipt.changeAmount)}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="h-9 rounded-xl border border-[#E8EDF3] text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Printer size={14} /> Cetak
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast("Pada aplikasi produksi, tombol ini membuka WhatsApp dengan teks struk otomatis.");
                  setLastReceipt(null);
                }}
                className="h-9 rounded-xl bg-[#25D366] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle size={14} /> WhatsApp
              </button>
            </div>
            <button
              type="button"
              onClick={() => setLastReceipt(null)}
              className="w-full h-9 rounded-xl bg-[#16845B] text-white text-xs font-bold"
            >
              Tutup Struk Demo
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Demo Product Modal */}
      {newProdOpen && (
        <div className="fixed inset-0 z-50 bg-[#182230]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E8EDF3]">
              <h3 className="text-sm font-extrabold">
                {editingProd ? "Edit Produk Demo (Sandbox)" : "Tambah Produk Demo (Sandbox)"}
              </h3>
              <button type="button" onClick={() => setNewProdOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddDemoProduct} className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Nama Produk</label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="Contoh: Kopi Kapal Api /dus"
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Kategori</label>
                  <input
                    type="text"
                    value={newProdCat}
                    onChange={(e) => setNewProdCat(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Stok</label>
                  <input
                    type="number"
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Harga Beli</label>
                  <input
                    type="number"
                    value={newProdBuy}
                    onChange={(e) => setNewProdBuy(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Harga Jual</label>
                  <input
                    type="number"
                    value={newProdSell}
                    onChange={(e) => setNewProdSell(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#16845B] text-white text-xs font-bold"
              >
                {editingProd ? "Simpan Perubahan Demo" : "Simpan ke Sandbox Demo"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Catat Mutasi / Stok Opname Demo */}
      {opnameOpen && (
        <div className="fixed inset-0 z-50 bg-[#182230]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E8EDF3]">
              <h3 className="text-sm font-extrabold">Catat Mutasi / Stok Opname (Demo)</h3>
              <button type="button" onClick={() => setOpnameOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmitOpname} className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Produk</label>
                <select
                  value={opnameProdId}
                  onChange={(e) => setOpnameProdId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Saat ini: {p.stock} {p.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Jenis Mutasi</label>
                  <select
                    value={opnameType}
                    onChange={(e) =>
                      setOpnameType(e.target.value as "IN" | "OUT" | "ADJUSTMENT")
                    }
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                  >
                    <option value="ADJUSTMENT">Stok Opname (Set Fisik)</option>
                    <option value="IN">Stok Masuk (+)</option>
                    <option value="OUT">Stok Keluar (-)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    {opnameType === "ADJUSTMENT" ? "Stok Fisik Baru" : "Jumlah"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={opnameQty}
                    onChange={(e) => setOpnameQty(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Alasan / Catatan</label>
                <input
                  type="text"
                  value={opnameReason}
                  onChange={(e) => setOpnameReason(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#16845B] text-white text-xs font-bold"
              >
                Simpan Mutasi Demo
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Panduan Demo */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 bg-[#182230]/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8EDF3]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3] mb-4">
              <h3 className="text-base font-bold text-[#182230]">Panduan Mode Demo SembakoSmart</h3>
              <button type="button" onClick={() => setHelpOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <ol className="space-y-2.5 text-[13px] text-[#4B5563] list-decimal list-inside">
              <li>Bebas coba semua 8 modul: tambah/edit produk, transaksi Kasir POS, stok opname, restock, hingga ekspor CSV.</li>
              <li>Ubah sakelar izin di <em>Pengguna &amp; Akses</em> lalu klik <strong>Kasir (KASIR)</strong> di bar atas untuk melihat penegakan RBAC langsung.</li>
              <li>Semua perubahan hanya berjalan di browser Anda — 100% terpisah dari database asli Toko Sembako Berkah Jaya.</li>
            </ol>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-[#16845B] text-white text-xs font-bold"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Modal Tambah Akun Kasir Demo */}
      {addUserOpen && (
        <div className="fixed inset-0 z-50 bg-[#182230]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E8EDF3]">
              <h3 className="text-sm font-extrabold">Tambah Akun Kasir Demo</h3>
              <button type="button" onClick={() => setAddUserOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddDemoUser} className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Nama Kasir</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Contoh: Kasir Shift Sore"
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Email / Username Demo</label>
                <input
                  type="text"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="Contoh: kasir-sore@demo.local"
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] text-sm"
                />
              </div>
              <div className="p-2.5 rounded-xl bg-[#E8F7EF] text-[11px] font-semibold text-[#16845B]">
                Khusus 1 Pemilik Toko — akun tambahan otomatis berperan sebagai Kasir (KASIR).
              </div>
              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#16845B] text-white text-xs font-bold"
              >
                Tambah ke Sandbox Demo
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
