"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { SignIn } from "@clerk/nextjs";
import { ShieldCheck, Mail, Lock, User, Eye, EyeOff, ArrowRight } from "lucide-react";

export default function SignInPortalClient() {
  const router = useRouter();
  const [tab, setTab] = useState<"owner" | "staff">("owner");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleOwnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/owner-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Username atau kata sandi salah.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[430px] space-y-4">
      {/* Mode Switcher: Pemilik Toko vs Karyawan Gmail */}
      <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-white border border-[#E8EDF3] shadow-2xs">
        <button
          type="button"
          onClick={() => {
            setTab("owner");
            setError("");
          }}
          className={`h-10 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition ${
            tab === "owner"
              ? "bg-[#16845B] text-white shadow-xs"
              : "text-[#637083] hover:text-[#182230]"
          }`}
        >
          <ShieldCheck size={15} /> Pemilik Toko
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("staff");
            setError("");
          }}
          className={`h-10 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition ${
            tab === "staff"
              ? "bg-[#16845B] text-white shadow-xs"
              : "text-[#637083] hover:text-[#182230]"
          }`}
        >
          <Mail size={15} /> Karyawan (Gmail)
        </button>
      </div>

      {tab === "owner" ? (
        <div className="bg-white rounded-2xl border border-[#E8EDF3] shadow-sm p-6 space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-[#182230]">
              Masuk Akun Pemilik Toko
            </h2>
            <p className="text-xs text-[#778397] mt-1">
              Sesi otomatis tetap aktif selama 30 hari — tutup dan buka aplikasi kembali langsung masuk ke Dashboard.
            </p>
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FEECEE] border border-[#ED695F]/30 text-xs font-semibold text-[#D6453D]">
              {error}
            </div>
          )}

          <form onSubmit={handleOwnerSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#182230] mb-1.5">
                Username Pemilik
              </label>
              <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] focus-within:border-[#16845B] focus-within:bg-white transition">
                <User size={16} className="text-[#9AA4B2] shrink-0" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full bg-transparent text-sm text-[#182230] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#182230] mb-1.5">
                Kata Sandi
              </label>
              <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC] focus-within:border-[#16845B] focus-within:bg-white transition">
                <Lock size={16} className="text-[#9AA4B2] shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full bg-transparent text-sm text-[#182230] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-[#9AA4B2] hover:text-[#182230]"
                  aria-label="Tampilkan sandi"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-[#16845B] hover:bg-[#116E4B] disabled:opacity-50 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs transition"
            >
              {loading ? "Memverifikasi..." : "Masuk ke Toko"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="px-4 py-3 rounded-xl bg-[#FFF7ED] border border-[#FDBA74]/60 text-[11px] text-[#9A3412] leading-relaxed">
            <strong>Khusus Karyawan Kasir:</strong> Masuk menggunakan akun <strong>Google (Gmail)</strong> Anda. Akun otomatis terdaftar sebagai <strong>Kasir</strong> dan memerlukan konfirmasi dari Pemilik Toko (Mas Syarif) sebelum aktif.
          </div>
          <SignIn
            routing="path"
            path="/sign-in"
            signUpUrl="/sign-up"
            fallbackRedirectUrl="/"
            appearance={{
              elements: {
                rootBox: "w-full flex justify-center",
                card: "shadow-sm border border-[#E8EDF3] rounded-2xl w-full",
                formButtonPrimary:
                  "bg-[#16845B] hover:bg-[#116E4B] text-white font-bold shadow-xs",
                footerActionLink: "text-[#16845B] hover:text-[#116E4B] font-bold",
              },
            }}
          />
        </div>
      )}
    </div>
  );
}
