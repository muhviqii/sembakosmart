import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import AppShell from "@/components/AppShell";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SembakoSmart — Toko Sembako Berkah Jaya",
  description: "Aplikasi Kasir (POS) & Manajemen Stok Toko Sembako Berkah Jaya",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#16845B",
          borderRadius: "0.75rem",
        },
      }}
    >
      <html lang="id">
        <body className={inter.className}>
          <AppShell>{children}</AppShell>
        </body>
      </html>
    </ClerkProvider>
  );
}
