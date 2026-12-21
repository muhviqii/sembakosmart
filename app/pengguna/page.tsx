"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Receipt,
  LayoutGrid,
  Package,
  TrendingUp,
  Archive,
  ShoppingCart,
  FileBarChart,
  Check,
  UserPlus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Clock,
  UserCheck,
  Ban,
} from "lucide-react";

interface UserData {
  id: string;
  name: string;
  username: string;
  role: "ADMIN" | "KASIR";
  status: "ACTIVE" | "PENDING" | "SUSPENDED";
  createdAt: string;
}

interface ModulePermission {
  key: string;
  label: string;
  icon: React.ElementType;
}

const MODULES: ModulePermission[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { key: "kasir", label: "Kasir / POS", icon: Receipt },
  { key: "produk", label: "Data Produk", icon: Package },
  { key: "prediksi", label: "Prediksi Stok", icon: TrendingUp },
  { key: "stok", label: "Manajemen Stok", icon: Archive },
  { key: "pembelian", label: "Pembelian Supplier", icon: ShoppingCart },
  { key: "laporan", label: "Laporan Penjualan", icon: FileBarChart },
];

const DEFAULT_KASIR_PERMISSIONS: Record<string, boolean> = {
  dashboard: true,
  kasir: true,
  produk: false,
  prediksi: false,
  stok: false,
  pembelian: false,
  laporan: false,
};

export default function UsersPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);

  const [kasirEnabled, setKasirEnabled] = useState(true);
  const [kasirPerms, setKasirPerms] = useState<Record<string, boolean>>(
    DEFAULT_KASIR_PERMISSIONS
  );
  const [savedNotice, setSavedNotice] = useState("Tersimpan otomatis");

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [formName, setFormName] = useState("");
  const [formUsername, setFormUsername] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formRole, setFormRole] = useState<"ADMIN" | "KASIR">("KASIR");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadPermissions() {
      try {
        const res = await fetch("/api/permissions", { cache: "no-store" });
        if (res.ok && active) {
          const data = await res.json();
          if (data.perms) setKasirPerms(data.perms);
          if (typeof data.enabled === "boolean") setKasirEnabled(data.enabled);
        }
      } catch {
        // fallback to defaults
      }
    }
    loadPermissions();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchUsers() {
      try {
        const res = await fetch("/api/users", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          if (active && Array.isArray(json.users)) {
            setUsers(json.users);
          }
        }
      } catch (err) {
        console.error("Gagal memuat pengguna:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchUsers();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const persistPermissions = async (
    nextEnabled: boolean,
    nextPerms: Record<string, boolean>
  ) => {
    setSavedNotice("Menyimpan...");
    try {
      const res = await fetch("/api/permissions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: nextEnabled, perms: nextPerms }),
      });
      if (res.ok) {
        setSavedNotice("Tersimpan di database");
        window.dispatchEvent(new Event("sembakosmart:permissions-updated"));
      } else {
        setSavedNotice("Gagal menyimpan");
      }
    } catch {
      setSavedNotice("Gagal menyimpan");
    }
  };

  const toggleModule = (key: string) => {
    const next = { ...kasirPerms, [key]: !kasirPerms[key] };
    setKasirPerms(next);
    void persistPermissions(kasirEnabled, next);
  };

  const handleSavePermissions = async () => {
    await persistPermissions(kasirEnabled, kasirPerms);
    showToast("Perubahan hak akses peran berhasil disimpan & langsung berlaku.");
  };

  const openModal = (user?: UserData) => {
    if (user) {
      setEditingUser(user);
      setFormName(user.name);
      setFormUsername(user.username);
      setFormRole(user.role);
      setFormPassword("");
    } else {
      setEditingUser(null);
      setFormName("");
      setFormUsername("");
      setFormPassword("");
      setFormRole("KASIR");
    }
    setShowModal(true);
  };

  const handleSubmitUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formUsername.trim()) return;
    if (!editingUser && !formPassword) {
      alert("Kata sandi wajib diisi untuk akun baru.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/users", {
        method: editingUser ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingUser ? { id: editingUser.id } : {}),
          name: formName.trim(),
          username: formUsername.trim(),
          role: formRole,
          ...(formPassword ? { password: formPassword } : {}),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Gagal menyimpan data pengguna.");
        return;
      }

      setShowModal(false);
      showToast(
        editingUser
          ? "Data pengguna berhasil diperbarui."
          : "Pengguna baru berhasil ditambahkan."
      );
      setRefreshKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (
    u: UserData,
    nextStatus: "ACTIVE" | "SUSPENDED"
  ) => {
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, status: nextStatus }),
    });
    if (res.ok) {
      showToast(
        nextStatus === "ACTIVE"
          ? `Akun "${u.name}" disetujui & aktif sebagai Kasir.`
          : `Akun "${u.name}" dinonaktifkan sementara.`
      );
      setRefreshKey((k) => k + 1);
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.error || "Gagal memperbarui status akun.");
    }
  };

  const pendingUsers = users.filter((u) => u.status === "PENDING");

  const handleDeleteUser = async (u: UserData) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus akun "${u.name}"?`)) return;
    const res = await fetch(`/api/users?id=${u.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast(`Pengguna "${u.name}" berhasil dihapus.`);
      setRefreshKey((k) => k + 1);
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.error || "Gagal menghapus pengguna (mungkin sudah memiliki riwayat transaksi).");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight text-[#182230] leading-tight">
            Pengguna &amp; Hak Akses
          </h1>
          <p className="text-[13px] text-[#778397] mt-1">
            Kelola dua jenis akses toko: Pemilik dan Kasir.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => openModal()}
            className="h-11 px-4 rounded-xl bg-white border border-[#E8EDF3] hover:border-[#16845B] text-[#182230] text-xs font-bold inline-flex items-center gap-2 transition"
          >
            <UserPlus size={15} /> Tambah akun
          </button>
          <button
            type="button"
            onClick={handleSavePermissions}
            className="h-11 px-5 rounded-xl bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs transition"
          >
            <Check size={15} /> Simpan perubahan
          </button>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#E8F7EF] border border-[#16845B]/20 text-xs font-bold text-[#16845B]">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Permintaan Akun Karyawan Baru (Konfirmasi Gmail oleh Mas Syarif) */}
      {pendingUsers.length > 0 && (
        <div className="bg-[#FFF7ED] border border-[#FDBA74]/70 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#9A3412]">
            <Clock size={16} />
            <h2 className="text-sm font-extrabold">
              Konfirmasi Gmail Karyawan Baru ({pendingUsers.length})
            </h2>
          </div>
          <p className="text-xs text-[#9A3412]/90">
            Pastikan Gmail di bawah benar-benar milik karyawan Toko Sembako Berkah Jaya sebelum menyetujuinya sebagai Kasir.
          </p>
          <div className="space-y-2">
            {pendingUsers.map((u) => (
              <div
                key={u.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-[#FED7AA]"
              >
                <div>
                  <p className="text-xs font-bold text-[#182230]">{u.name}</p>
                  <p className="text-[11px] font-mono text-[#778397]">{u.username}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(u, "ACTIVE")}
                    className="h-8 px-3 rounded-lg bg-[#16845B] hover:bg-[#116E4B] text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <UserCheck size={13} /> Setujui Kasir
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteUser(u)}
                    className="h-8 px-3 rounded-lg border border-[#FEE2E2] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] text-xs font-bold"
                  >
                    Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2 Role Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] border-l-4 border-l-[#16845B] shadow-2xs flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#E8F7EF] text-[#16845B] flex items-center justify-center shrink-0">
              <Users size={20} />
            </div>
            <div>
              <p className="text-[10px] font-extrabold tracking-widest text-[#16845B] uppercase">
                Akses Utama
              </p>
              <h2 className="text-base font-extrabold text-[#182230] mt-0.5">Pemilik</h2>
              <p className="text-xs text-[#778397] mt-1">
                Kontrol penuh atas seluruh operasional dan pengaturan toko.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8F7EF] text-[#16845B] text-[11px] font-bold shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16845B]" /> Aktif
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8EDF3] border-l-4 border-l-[#477CCE] shadow-2xs flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#EAF1FF] text-[#477CCE] flex items-center justify-center shrink-0">
              <Receipt size={20} />
            </div>
            <div>
              <p className="text-[10px] font-extrabold tracking-widest text-[#477CCE] uppercase">
                Akses Operasional
              </p>
              <h2 className="text-base font-extrabold text-[#182230] mt-0.5">Kasir</h2>
              <p className="text-xs text-[#778397] mt-1">
                Akses terbatas sesuai izin yang ditetapkan oleh Pemilik.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={kasirEnabled}
            onClick={() => {
              const next = !kasirEnabled;
              setKasirEnabled(next);
              persistPermissions(next, kasirPerms);
            }}
            className={`w-11 h-6 rounded-full p-0.5 transition shrink-0 ${
              kasirEnabled ? "bg-[#16845B]" : "bg-[#CBD5E1]"
            }`}
            aria-label="Aktifkan akses Kasir"
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                kasirEnabled ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Matrix Izin + Aturan Peran */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs overflow-hidden">
          <div className="px-6 py-5 border-b border-[#E8EDF3] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-[#182230]">Hak akses per peran</h2>
              <p className="text-xs text-[#778397] mt-0.5">
                Klik sakelar untuk mengubah izin Kasir
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F7EF] text-[#16845B] text-[11px] font-bold">
              <Check size={12} /> {savedNotice}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8EDF3] text-[11px] font-bold tracking-wider text-[#9AA4B2] uppercase">
                  <th className="px-6 py-3.5">Modul Aplikasi</th>
                  <th className="px-6 py-3.5 text-center">Pemilik</th>
                  <th className="px-6 py-3.5 text-center">Kasir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F3F7] text-[13px]">
                {MODULES.map((mod) => {
                  const Icon = mod.icon;
                  const allowed = kasirEnabled && Boolean(kasirPerms[mod.key]);
                  return (
                    <tr key={mod.key} className="hover:bg-[#FAFBFD]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Icon size={17} className="text-[#778397]" />
                          <span className="font-semibold text-[#182230]">{mod.label}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex w-7 h-7 rounded-full bg-[#E8F7EF] text-[#16845B] items-center justify-center">
                          <Check size={14} />
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={allowed}
                          disabled={!kasirEnabled}
                          onClick={() => toggleModule(mod.key)}
                          className={`w-10 h-6 rounded-full p-0.5 transition disabled:opacity-40 ${
                            allowed ? "bg-[#16845B]" : "bg-[#E2E8F0]"
                          }`}
                          aria-label={`Izin Kasir untuk ${mod.label}`}
                        >
                          <span
                            className={`block w-5 h-5 rounded-full bg-white shadow-2xs transition-transform ${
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
              {
                num: "01",
                title: "Pemilik",
                desc: "Dapat mengakses seluruh modul, laporan, dan pengaturan hak akses.",
              },
              {
                num: "02",
                title: "Kasir",
                desc: "Tidak dapat mengubah peran atau membuka modul tanpa izin Pemilik.",
              },
              {
                num: "03",
                title: "Proteksi data",
                desc: "Aksi penghapusan dan perubahan stok selalu memerlukan konfirmasi.",
              },
            ].map((rule) => (
              <div key={rule.num} className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#F1F5F9] text-[#64748B] text-[11px] font-bold flex items-center justify-center shrink-0">
                  {rule.num}
                </span>
                <div>
                  <h3 className="text-xs font-bold text-[#182230]">{rule.title}</h3>
                  <p className="text-xs text-[#778397] mt-0.5 leading-relaxed">
                    {rule.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              showToast("Riwayat aktivitas stok & transaksi tercatat otomatis di Manajemen Stok & Laporan.")
            }
            className="w-full h-10 rounded-xl border border-[#E8EDF3] hover:border-[#16845B] text-xs font-bold text-[#182230] inline-flex items-center justify-center gap-1.5 transition"
          >
            Lihat riwayat aktivitas <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Daftar Akun Pengguna */}
      <div className="bg-white rounded-2xl border border-[#E8EDF3] shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8EDF3]">
          <h2 className="text-[15px] font-bold text-[#182230]">Daftar akun terdaftar</h2>
          <p className="text-xs text-[#778397] mt-0.5">
            Akun operator yang terhubung langsung dengan database &amp; pilihan kasir di POS
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EDF3] text-[11px] font-bold tracking-wider text-[#9AA4B2] uppercase">
                <th className="px-6 py-3.5">Nama</th>
                <th className="px-6 py-3.5">Email / Username</th>
                <th className="px-6 py-3.5">Peran</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F3F7] text-[13px]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-[#778397]">
                    Memuat akun pengguna...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-[#778397]">
                    Belum ada akun pengguna terdaftar.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-6 py-3.5 font-bold text-[#182230]">{u.name}</td>
                    <td className="px-6 py-3.5 font-mono text-xs text-[#778397]">
                      {u.username}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          u.role === "ADMIN"
                            ? "bg-[#E8F7EF] text-[#16845B]"
                            : "bg-[#EAF1FF] text-[#477CCE]"
                        }`}
                      >
                        {u.role === "ADMIN" && <ShieldCheck size={12} />}
                        {u.role === "ADMIN" ? "Pemilik Utama (1/1)" : "Kasir (KASIR)"}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          u.status === "ACTIVE"
                            ? "bg-[#E8F7EF] text-[#16845B]"
                            : u.status === "PENDING"
                            ? "bg-[#FFF3DF] text-[#C27816]"
                            : "bg-[#FEECEE] text-[#D6453D]"
                        }`}
                      >
                        {u.status === "ACTIVE"
                          ? "Aktif"
                          : u.status === "PENDING"
                          ? "Menunggu"
                          : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center justify-center gap-2">
                        {u.role !== "ADMIN" && u.status !== "ACTIVE" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(u, "ACTIVE")}
                            className="w-8 h-8 rounded-lg border border-[#E8EDF3] hover:border-[#16845B] hover:text-[#16845B] text-[#637083] flex items-center justify-center"
                            title="Aktifkan / Setujui Kasir"
                          >
                            <UserCheck size={14} />
                          </button>
                        )}
                        {u.role !== "ADMIN" && u.status === "ACTIVE" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(u, "SUSPENDED")}
                            className="w-8 h-8 rounded-lg border border-[#E8EDF3] hover:border-[#D18B24] hover:text-[#D18B24] text-[#637083] flex items-center justify-center"
                            title="Nonaktifkan sementara"
                          >
                            <Ban size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openModal(u)}
                          className="w-8 h-8 rounded-lg border border-[#E8EDF3] hover:border-[#16845B] hover:text-[#16845B] text-[#637083] flex items-center justify-center"
                          title="Edit akun"
                        >
                          <Pencil size={14} />
                        </button>
                        {u.role !== "ADMIN" && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            className="w-8 h-8 rounded-lg border border-[#E8EDF3] hover:border-[#ED695F] hover:text-[#ED695F] text-[#637083] flex items-center justify-center"
                            title="Hapus akun"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Akun */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-[#182230]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8EDF3]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8EDF3] mb-4">
              <h3 className="text-base font-bold text-[#182230]">
                {editingUser ? "Edit Akun Pengguna" : "Tambah Akun Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 text-[#778397] hover:text-[#182230]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitUser} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#182230] mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Syarif"
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#182230] mb-1">
                  Email / Username Login
                </label>
                <input
                  type="text"
                  required
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  placeholder="Contoh: kasir2@sembakosmart.id"
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm"
                />
                <p className="text-[11px] text-[#778397] mt-1">
                  Gunakan format email agar akun otomatis aktif untuk login Clerk.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#182230] mb-1">
                  Kata Sandi {editingUser && "(Kosongkan jika tidak diubah)"}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#182230] mb-1">
                  Peran (Role)
                </label>
                {editingUser &&
                (editingUser.username.toLowerCase() === "admin" ||
                  editingUser.username.toLowerCase() === "syarif") ? (
                  <div className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] text-sm font-semibold text-[#182230] flex items-center justify-between">
                    <span>Pemilik Utama (ADMIN)</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8F7EF] text-[#16845B]">
                      Pemilik Utama
                    </span>
                  </div>
                ) : (
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as "ADMIN" | "KASIR")}
                    className="w-full h-10 px-3 rounded-xl border border-[#E8EDF3] bg-white text-sm"
                  >
                    <option value="KASIR">Kasir (KASIR) — Default Karyawan</option>
                    <option value="ADMIN">Pemilik Toko (ADMIN) — Diangkat oleh Mas Syarif</option>
                  </select>
                )}
                <p className="text-[11px] text-[#778397] mt-1">
                  Karyawan otomatis menjadi Kasir kecuali Mas Syarif mengangkatnya menjadi Pemilik Toko.
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 h-10 rounded-xl border border-[#E8EDF3] text-xs font-bold text-[#637083]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 h-10 rounded-xl bg-[#16845B] hover:bg-[#116E4B] disabled:opacity-40 text-white text-xs font-bold"
                >
                  {submitting ? "Menyimpan..." : "Simpan Akun"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
