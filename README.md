# SembakoSmart — POS & Inventory Management System (Public Demo & Portfolio Showcase)

**SembakoSmart** is a full-stack Point of Sale (POS), inventory tracking, restock prediction, and sales analytics application built for **Toko Sembako Berkah Jaya** (Cikarang Selatan, Indonesia). Designed with a **Dual-UI Mobile-First & Desktop** strategy, the platform helps grocery retail owners transition from manual ledger bookkeeping to accurate, real-time digital operations across desktop browsers and Android mobile devices.

**Live Interactive Demo (Dummy Login — 100% Isolated Sandbox):** [https://sembako-smart.vercel.app/demo](https://sembako-smart.vercel.app/demo)

> **Privacy & Production Separation:** This public repository showcases the project architecture and interactive sandbox demo for academic evaluation and portfolio review. The client's live production store is maintained in a **separate private repository** backed by an isolated **Neon Cloud PostgreSQL** database and **Vercel Environment Variables** — zero real store data or credentials exist in this public repository.

---

## Key Features

- **Real-Time Executive Dashboard (`/`)** — Live sales totals, transaction counters, low-stock & out-of-stock alerts, 7-day sales trend chart, top-selling product rankings, and automatic 15-second multi-device sync across Owner and Cashier phones.
- **Point of Sale / Cashier (`/kasir`)** — Fast product catalog search (by name, SKU, or barcode), category filter, sticky cart with quantity controls and discounts, multi-method checkout (`Cash`, `QRIS`, `Debit`) with instant change calculation, printable receipts, and 1-click **WhatsApp receipt sharing**.
- **Master Product & Category Catalog (`/produk`)** — Full CRUD for products and categories, wholesale purchase price vs. retail selling price tracking, minimum stock thresholds, pagination, inline validation, and foreign-key delete protection for items with transaction history.
- **Inventory & Stock Movement Ledger (`/manajemen-stok`)** — Quick stock adjustments, Stock-In / Stock-Out / Stock Opname recording with audit reasons, and a live chronological **Stock Movement History** ledger synced automatically across devices.
- **Supplier Purchasing & Restock (`/pembelian`)** — Supplier purchase order builder (pre-configured with wholesale supplier catalog), automatic inventory increment on receipt, and historical purchase ledger.
- **Smart Stock Prediction (`/prediksi`)** — 30-day rolling consumption analysis calculating average daily sales, 7-day demand forecast, safety stock buffer, and prioritized restock recommendations linked directly to supplier purchasing.
- **Sales Reporting & CSV Export (`/laporan`)** — Date-range and payment-method filtering, receipt inspection modal, print/WhatsApp receipt resend, and UTF-8 Excel-ready CSV export.
- **Authentication & Approval-Gated 1-Owner RBAC (`/sign-in`, `/sign-up`, `/pengguna`)** — Real Email/Password & **Google OAuth** authentication powered by **Clerk**, strictly locked to **1 Store Owner (`ADMIN`)** and unlimited **Cashier (`KASIR`)** staff accounts, owner approval gate for self-registered staff (`PENDING` → `ACTIVE`), and database-enforced per-module permission switches.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16.5 (App Router, Turbopack, `proxy.ts`), React 19, TypeScript 5 |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/turbopack`), Lucide React Icons |
| **Authentication** | Clerk (`@clerk/nextjs` — Email/Password + Google OAuth + Approval-Gated RBAC) |
| **Database & ORM** | Neon Serverless PostgreSQL + Prisma ORM v6 |
| **Hosting & Mobile** | Vercel Production + PWA Manifest + Capacitor 8 (Android) |
| **Security** | Route & API middleware protection, 1-Owner enforcement, atomic Prisma `$transaction` stock updates |

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20`
- **PostgreSQL** (local instance, cloud Postgres, or built-in `npm run db:start` via Prisma Dev)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/bayusamudrab08-a11y/Sembako-Smart.git
cd Sembako-Smart
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and set your PostgreSQL connection string:
```bash
cp .env.example .env
```
If you do not have a standalone PostgreSQL server installed, you can start a local Prisma Postgres server in a separate terminal:
```bash
npm run db:start
```

### 3. Push Database Schema & Seed Initial Master Data
```bash
npx prisma generate
npx prisma db push
npm run db:seed
```
> **Note:** Initial seed prepares the store profile, owner/cashier accounts, product categories, supplier (`BANDAR TELUR`), and wholesale product catalog with **zero initial transactions and Rp 0 revenue**, ready for immediate live production use.

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Mobile (Android / Capacitor)

SembakoSmart supports mobile access in two ways:
1. **Installable Web App (PWA):** Open the deployed or LAN URL in Chrome on Android and choose **Add to Home Screen**.
2. **Android APK via Capacitor:**
   - Automated APK builds are configured in `.github/workflows/build-android-apk.yml` (downloadable from the GitHub **Actions** tab after each push).
   - Local APK build (requires JDK 21 & Android SDK):
     ```bash
     npx cap sync android
     cd android && ./gradlew assembleDebug
     ```

---

## Project Architecture

```text
├── app/
│   ├── api/                 # REST API route handlers (Prisma + PostgreSQL)
│   │   ├── auth/me/         # Authenticated Clerk + Prisma user sync
│   │   ├── categories/      # Category CRUD
│   │   ├── dashboard/       # Aggregated KPIs, 7-day trend, top products
│   │   ├── permissions/     # Database-persisted Cashier module RBAC
│   │   ├── prediksi/        # 30-day rolling stock forecast engine
│   │   ├── products/        # Master product CRUD
│   │   ├── purchases/       # Supplier restock transactions
│   │   ├── recommendations/ # Co-purchase recommendation engine
│   │   ├── reports/sales/   # Filterable sales reporting
│   │   ├── stock/           # Stock adjustments & movement history
│   │   ├── transactions/    # Atomic POS checkout + stock deduction
│   │   └── users/           # 1-Owner & Cashier approval/management + Clerk sync
│   ├── sign-in/             # Branded Clerk Sign-In (Email + Google OAuth)
│   ├── sign-up/             # Approval-gated Staff Sign-Up
│   ├── kasir/               # Point of Sale screen
│   ├── produk/              # Master Data Products screen
│   ├── prediksi/            # Stock Prediction screen
│   ├── manajemen-stok/      # Inventory & Stock Opname screen
│   ├── pembelian/           # Supplier Purchasing screen
│   ├── laporan/             # Sales Reports & CSV Export screen
│   ├── pengguna/            # Users & Role Access screen
│   └── page.tsx             # Executive Dashboard
├── components/AppShell.tsx  # Responsive Dual-UI (Sidebar + Topbar + BottomNav)
├── lib/                     # Prisma singleton & formatting utilities
├── prisma/                  # Schema, migrations, seed & reset scripts
└── android/                 # Capacitor Android native project
```

---

## Team & Credits

Developed as a real-world retail software delivery project for **Toko Sembako Berkah Jaya** (Owner: Mr. Syarif):

- **Bayu Samudra B** ([@bayusamudrab08-a11y](https://github.com/bayusamudrab08-a11y)) — Project Manager & Full-Stack / Backend Lead
- **Muhamad Viqi** ([@muhviqii](https://github.com/muhviqii)) — Front-End & Mobile App Developer
- **Muhammad Hafiz Azvi** ([@muhammadhafizazvi-a11y](https://github.com/muhammadhafizazvi-a11y)) — UI/UX Designer

---

## License

This project is built for real-world retail deployment and academic portfolio demonstration.
