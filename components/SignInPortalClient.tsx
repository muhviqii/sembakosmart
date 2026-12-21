"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { SignIn } from "@clerk/nextjs";
import { Eye, EyeOff, Lock, User, ShieldCheck, Mail } from "lucide-react";

export default function SignInPortalClient() {
  const router = useRouter();
  const [mode, setMode] = useState<"owner" | "staff">("owner");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleOwnerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/owner-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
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
            Toko Sembako Berkah Jaya · Portal Pemilik &amp; Karyawan Kasir
          </p>
        </div>
      </div>

      {/* Mode Switcher Tabs: Pemilik (Username/Password Persistent) vs Karyawan (Gmail/Google) */}
      <div className="w-full max-w-[420px] mb-4 p-1 bg-white border border-[#E8EDF3] rounded-2xl grid grid-cols-2 gap-1 shadow-2xs">
        <button
          type="button"
          onClick={() => {
            setMode("owner");
            setError("");
          }}
          className={`h-10 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
            mode === "owner"
              ? "bg-[#16845B] text-white shadow-xs"
              : "text-[#637083] hover:text-[#182230]"
          }`}
        >
          <ShieldCheck size={14} /> Pemilik Toko
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("staff");
            setError("");
          }}
          className={`h-10 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
            mode === "staff"
              ? "bg-[#16845B] text-white shadow-xs"
              : "text-[#637083] hover:text-[#182230]"
          }`}
        >
          <Mail size={14} /> Karyawan (Gmail)
        </button>
      </div>

      {mode === "owner" ? (
        <div className="w-full max-w-[420px] bg-white rounded-2xl border border-[#E8EDF3] shadow-sm p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-[#182230]">
              Masuk Pemilik Toko
            </h2>
            <p className="text-xs text-[#778397] mt-0.5">
              Login tetap aktif otomatis di perangkat ini walau aplikasi ditutup.
            </p>
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FEECEE] border border-[#ED695F]/30 text-xs font-semibold text-[#D6453D]">
              {error}
            </div>
          )}

          <form onSubmit={handleOwnerLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#182230] mb-1.5">
                Username
              </label>
              <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] focus-within:border-[#16845B] focus-within:bg-white transition">
                <User size={16} className="text-[#9AA4B2] shrink-0" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username pemilik"
                  className="w-full bg-transparent text-sm text-[#182230] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#182230] mb-1.5">
                Kata Sandi
              </label>
              <div className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#E8EDF3] focus-within:border-[#16845B] focus-within:bg-white transition">
                <Lock size={16} className="text-[#9AA4B2] shrink-0" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full bg-transparent text-sm text-[#182230] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="text-[#9AA4B2] hover:text-[#182230]"
                  aria-label="Tampilkan sandi"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-[#16845B] hover:bg-[#116E4B] disabled:opacity-50 text-white text-sm font-bold shadow-xs transition"
            >
              {loading ? "Memverifikasi..." : "Masuk ke Toko"}
            </button>
          </form>

          <div className="pt-3 border-t border-[#F0F3F7] text-center">
            <button
              type="button"
              onClick={() => setMode("staff")}
              className="text-xs font-bold text-[#16845B] hover:underline"
            >
              Karyawan kasir? Masuk menggunakan Gmail di sini →
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-[420px] space-y-3">
          <div className="px-4 py-3 rounded-xl bg-[#FFF7ED] border border-[#FDBA74]/60 text-[11px] font-medium text-[#9A3412] text-center">
            Karyawan yang login via <strong>Gmail / Google</strong> otomatis terdaftar sebagai{" "}
            <strong>Kasir</strong> dan memerlukan konfirmasi 1 kali dari <strong>Mas Syarif</strong> di menu Pengguna &amp; Akses.
          </div>

          <SignIn
            routing="path"
            path="/sign-in"
            signUpUrl="/sign-up"
            fallbackRedirectUrl="/"
            appearance={{
              elements: {
                rootBox: "w-full max-w-[420px] flex justify-center",
                card: "shadow-sm border border-[#E8EDF3] rounded-2xl w-full",
                formButtonPrimary:
                  "bg-[#16845B] hover:bg-[#116E4B] text-white font-bold shadow-xs",
                footerActionLink: "text-[#16845B] hover:text-[#116E4B] font-bold",
              },
            }}
          />
        </div>
      )}

      <p className="mt-6 text-center text-[11px] text-[#9AA4B2]">
        SembakoSmart V1.0 · Toko Sembako Berkah Jaya
      </p>
    </div>
  );
}
