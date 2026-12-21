import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col items-center justify-center p-4 py-10">
      <div className="mb-6 text-center space-y-2.5">
        <div className="w-14 h-14 rounded-2xl bg-[#16845B] text-white font-extrabold text-2xl flex items-center justify-center mx-auto shadow-md">
          S
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#182230]">
            Daftar Karyawan Kasir
          </h1>
          <p className="text-xs font-semibold text-[#778397] mt-1">
            Khusus karyawan Toko Sembako Berkah Jaya (bukan untuk pelanggan umum)
          </p>
        </div>
      </div>

      <div className="mb-4 max-w-[420px] w-full px-4 py-3 rounded-xl bg-[#FFF7ED] border border-[#FDBA74]/60 text-[11px] font-medium text-[#9A3412] text-center">
        Akun baru yang mendaftar mandiri otomatis berstatus <strong>Menunggu Persetujuan</strong> sampai disetujui oleh Pemilik Toko (Kang Syarif).
      </div>

      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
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

      <p className="mt-6 text-center text-[11px] text-[#9AA4B2]">
        SembakoSmart V1.0 · Toko Sembako Berkah Jaya
      </p>
    </div>
  );
}
