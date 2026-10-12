"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  Users,
  UserPlus,
  Search,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);

  // Form State
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formRole, setFormRole] = useState("CASHIER");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error("Gagal memuat pengguna:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const res = await fetch("/api/users");
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setUsers(data.users || []);
          }
        }
      } catch (err) {
        console.error("Gagal memuat data awal:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleOpenModal = (user?: UserData) => {
    if (user) {
      setEditingUser(user);
      setFormName(user.name);
      setFormEmail(user.email);
      setFormRole(user.role);
      setFormPassword("");
    } else {
      setEditingUser(null);
      setFormName("");
      setFormEmail("");
      setFormPassword("");
      setFormRole("CASHIER");
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formEmail) {
      alert("Nama dan email wajib diisi!");
      return;
    }

    if (!editingUser && !formPassword) {
      alert("Kata sandi wajib diisi untuk pengguna baru!");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingUser) {
        const res = await fetch("/api/users", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingUser.id,
            name: formName,
            email: formEmail,
            role: formRole,
            ...(formPassword ? { password: formPassword } : {}),
          }),
        });

        if (res.ok) {
          setSuccessMessage("Data pengguna berhasil diperbarui!");
          handleCloseModal();
          fetchUsers();
        } else {
          const err = await res.json();
          alert(err.error || "Gagal memperbarui pengguna");
        }
      } else {
        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName,
            email: formEmail,
            password: formPassword,
            role: formRole,
          }),
        });

        if (res.ok) {
          setSuccessMessage("Pengguna baru berhasil ditambahkan!");
          handleCloseModal();
          fetchUsers();
        } else {
          const err = await res.json();
          alert(err.error || "Gagal menambah pengguna");
        }
      }
    } catch (err) {
      console.error("Error submitting user:", err);
      alert("Terjadi kesalahan sistem.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus pengguna "${name}"?`)) return;

    try {
      const res = await fetch(`/api/users?id=${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setSuccessMessage(`Pengguna "${name}" berhasil dihapus.`);
        fetchUsers();
      } else {
        alert("Gagal menghapus pengguna.");
      }
    } catch (err) {
      console.error("Delete user error:", err);
      alert("Terjadi kesalahan sistem.");
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      dateStyle: "medium",
    });
  };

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
            <Users size={28} color="#2563eb" /> Manajemen Pengguna (Users)
          </h1>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              onClick={fetchUsers}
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
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Segarkan
            </button>
            <button
              onClick={() => handleOpenModal()}
              style={{
                padding: "0.5rem 1rem",
                backgroundColor: "#2563eb",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                fontWeight: "bold",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <UserPlus size={18} /> Tambah Pengguna
            </button>
          </div>
        </div>
      </div>

      {successMessage && (
        <div
          style={{
            backgroundColor: "#dcfce7",
            color: "#166534",
            padding: "1rem",
            borderRadius: "8px",
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <CheckCircle2 size={20} />
          <span>{successMessage}</span>
          <button
            onClick={() => setSuccessMessage("")}
            style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", fontWeight: "bold" }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Bar Pencarian */}
      <div style={{ position: "relative", marginBottom: "1.5rem", maxWidth: "400px" }}>
        <input
          type="text"
          placeholder="Cari nama atau email pengguna..."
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

      {/* Tabel Pengguna */}
      <div style={{ border: "1px solid #e5e7eb", borderRadius: "8px", overflow: "hidden", backgroundColor: "#fff" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.95rem" }}>
          <thead>
            <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
              <th style={{ padding: "0.85rem 1rem" }}>Nama Pengguna</th>
              <th style={{ padding: "0.85rem 1rem" }}>Email</th>
              <th style={{ padding: "0.85rem 1rem" }}>Peran (Role)</th>
              <th style={{ padding: "0.85rem 1rem" }}>Tanggal Dibuat</th>
              <th style={{ padding: "0.85rem 1rem", textAlign: "center" }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "0.85rem 1rem", fontWeight: "bold" }}>{u.name}</td>
                <td style={{ padding: "0.85rem 1rem", color: "#555" }}>{u.email}</td>
                <td style={{ padding: "0.85rem 1rem" }}>
                  <span
                    style={{
                      padding: "0.25rem 0.6rem",
                      borderRadius: "12px",
                      fontSize: "0.75rem",
                      fontWeight: "bold",
                      backgroundColor: u.role === "ADMIN" ? "#eff6ff" : "#f3f4f6",
                      color: u.role === "ADMIN" ? "#1d4ed8" : "#374151",
                      border: u.role === "ADMIN" ? "1px solid #bfdbfe" : "1px solid #d1d5db",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                    }}
                  >
                    {u.role === "ADMIN" && <ShieldCheck size={12} />}
                    {u.role}
                  </span>
                </td>
                <td style={{ padding: "0.85rem 1rem", color: "#666" }}>{formatDate(u.createdAt)}</td>
                <td style={{ padding: "0.85rem 1rem", textAlign: "center" }}>
                  <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem" }}>
                    <button
                      onClick={() => handleOpenModal(u)}
                      style={{
                        padding: "0.35rem 0.75rem",
                        border: "1px solid #bfdbfe",
                        borderRadius: "6px",
                        backgroundColor: "#eff6ff",
                        color: "#1d4ed8",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        fontSize: "0.85rem",
                        fontWeight: "bold",
                      }}
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteUser(u.id, u.name)}
                      style={{
                        padding: "0.35rem 0.75rem",
                        border: "1px solid #fca5a5",
                        borderRadius: "6px",
                        backgroundColor: "#fef2f2",
                        color: "#dc2626",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        fontSize: "0.85rem",
                        fontWeight: "bold",
                      }}
                    >
                      <Trash2 size={14} /> Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "3rem", color: "#888" }}>
                  {loading ? "Memuat data pengguna..." : "Tidak ada pengguna ditemukan."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Tambah / Edit Pengguna */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div style={{ backgroundColor: "#fff", width: "420px", padding: "1.5rem", borderRadius: "8px", boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <h3 style={{ margin: 0, fontSize: "1.15rem" }}>
                {editingUser ? "Edit Pengguna" : "Tambah Pengguna Baru"}
              </h3>
              <button onClick={handleCloseModal} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "bold", marginBottom: "0.25rem" }}>
                  Nama Lengkap:
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  style={{ width: "100%", padding: "0.6rem", borderRadius: "6px", border: "1px solid #ccc" }}
                />
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "bold", marginBottom: "0.25rem" }}>
                  Email:
                </label>
                <input
                  type="email"
                  required
                  placeholder="budi@sembakosmart.com"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  style={{ width: "100%", padding: "0.6rem", borderRadius: "6px", border: "1px solid #ccc" }}
                />
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "bold", marginBottom: "0.25rem" }}>
                  Kata Sandi {editingUser && "(Kosongkan jika tidak diubah)"}:
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  placeholder="••••••••"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  style={{ width: "100%", padding: "0.6rem", borderRadius: "6px", border: "1px solid #ccc" }}
                />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "bold", marginBottom: "0.25rem" }}>
                  Peran (Role):
                </label>
                <select
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  style={{ width: "100%", padding: "0.6rem", borderRadius: "6px", border: "1px solid #ccc" }}
                >
                  <option value="CASHIER">Kasir (CASHIER)</option>
                  <option value="ADMIN">Administrator (ADMIN)</option>
                  <option value="MANAGER">Manajer / Pemilik (MANAGER)</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    flex: 1,
                    padding: "0.75rem",
                    backgroundColor: isSubmitting ? "#93c5fd" : "#2563eb",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    fontWeight: "bold",
                    cursor: isSubmitting ? "not-allowed" : "pointer",
                  }}
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan Pengguna"}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  style={{
                    padding: "0.75rem 1rem",
                    backgroundColor: "#f3f4f6",
                    color: "#374151",
                    border: "1px solid #ccc",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}