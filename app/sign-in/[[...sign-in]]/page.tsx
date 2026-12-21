import Link from "next/link";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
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
            Portal Internal Toko Sembako Berkah Jaya · Khusus 1 Pemilik &amp; Karyawan Kasir
          </p>
        </div>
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

      <div className="mt-5 w-full max-w-[420px] bg-white border border-[#E8EDF3] rounded-2xl p-4 text-center shadow-2xs space-y-2">
        <p className="text-xs text-[#637083]">
          Ingin mencoba tampilan &amp; fitur SembakoSmart tanpa login akun toko?
        </p>
        <Link
          href="/demo"
          className="inline-flex items-center justify-center w-full h-10 rounded-xl bg-[#E8F7EF] hover:bg-[#D1F2E1] text-[#16845B] text-xs font-extrabold transition"
        >
          Buka Mode Demo Interaktif (Tanpa Login) →
        </Link>
      </div>

      <p className="mt-5 text-center text-[11px] text-[#9AA4B2]">
        SembakoSmart V1.0 · Toko Sembako Berkah Jaya
      </p>
    </div>
  );
}
