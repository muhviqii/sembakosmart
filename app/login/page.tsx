"use client";

import React, { useState } from "react";
import { Lock, User, Eye, EyeOff, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError("Username dan kata sandi wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: trimmedUser,
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Login gagal. Periksa kembali username dan kata sandi Anda.");
        setSubmitting(false);
        return;
      }

      // Arahkan kembali ke halaman tujuan (hanya izinkan path internal yang aman)
      const params = new URLSearchParams(window.location.search);
      const from = params.get("from");
      const safeTarget =
        from && from.startsWith("/") && !from.startsWith("//") && from !== "/login"
          ? from
          : "/";

      window.location.href = safeTarget;
    } catch {
      setError("Tidak dapat menghubungi server. Periksa koneksi Anda.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-4">
      <div className="w-full max-w-[420px] space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#16845B] text-white font-extrabold text-2xl flex items-center justify-center mx-auto shadow-md">
            S
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#182230]">
              SembakoSmart
            </h1>
            <p className="text-xs font-semibold text-[#778397] mt-1">
              Toko Sembako Berkah Jaya · Sistem POS &amp; Inventori
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl border border-[#E8EDF3] shadow-sm p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-[#182230]">Masuk ke Aplikasi</h2>
            <p className="text-xs text-[#778397] mt-1">
              Gunakan akun Pemilik Toko atau Kasir untuk melanjutkan.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEECEE] border border-[#ED695F]/30 text-xs font-semibold text-[#D6453D]"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-bold text-[#182230] mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9AA4B2]"
                />
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] text-sm text-[#182230] placeholder:text-[#9AA4B2] focus:bg-white focus:border-[#16845B] focus:outline-none transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-bold text-[#182230] mb-1.5"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9AA4B2]"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] text-sm text-[#182230] placeholder:text-[#9AA4B2] focus:bg-white focus:border-[#16845B] focus:outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#9AA4B2] hover:text-[#182230]"
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl bg-[#16845B] hover:bg-[#116E4B] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs transition"
            >
              {submitting ? (
                "Memverifikasi..."
              ) : (
                <>
                  Masuk Sekarang <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-[#F0F3F7] flex items-center gap-2 text-[11px] text-[#778397]">
            <ShieldCheck size={15} className="text-[#16845B] shrink-0" />
            <span>
              Sesi dilindungi cookie terenkripsi (HttpOnly) &amp; pemisahan peran Pemilik / Kasir.
            </span>
          </div>
        </div>

        <p className="text-center text-[11px] text-[#9AA4B2]">
          SembakoSmart V1.0 · Toko Sembako Berkah Jaya
        </p>
      </div>
    </div>
  );
}
