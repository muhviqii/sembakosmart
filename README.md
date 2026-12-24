# SembakoSmart — Cloud POS & Inventory Management System

**SembakoSmart** is a full-stack Point of Sale (POS), inventory tracking, restock prediction, and sales analytics application built for **Toko Sembako Berkah Jaya** (Cikarang Selatan, Indonesia). Designed with a **Dual-UI Mobile-First & Desktop** strategy, the platform helps grocery retail owners transition from manual ledger bookkeeping to accurate, real-time digital operations across desktop browsers and Android mobile devices.

- **Live Interactive Demo (100% Isolated Sandbox — Dummy Login):** [https://sembako-smart.vercel.app/demo](https://sembako-smart.vercel.app/demo)
- **Production & Privacy:** The client's live production store is hosted in a separate private repository backed by an isolated **Neon Cloud PostgreSQL** database and **Vercel Environment Variables** — zero real store data or credentials exist in this public repository.

---

## Live Interactive Demo & Product Showcase

Experience the full **SembakoSmart** platform directly in your browser—no account registration or production database access required:

> **Launch Sandbox:** **[https://sembako-smart.vercel.app/demo](https://sembako-smart.vercel.app/demo)**

The interactive demo mounts the exact production UI components across all eight operational modules inside an **isolated, client-side in-memory sandbox**. Every checkout, stock adjustment, restock forecast, audit-trail report, and role permission toggle behaves identically to the live deployment while keeping real store data completely untouched.

| Demo Capability | How to Try It |
| :--- | :--- |
| **Instant Sandbox Access** | Use the pre-filled dummy credentials (`admin` / `admin`) or click **Masuk sebagai Pemilik (Demo)** for full Owner privileges, or **Masuk sebagai Kasir (Demo RBAC)** to preview restricted staff access. |
| **Live Role Switching** | Toggle between **Pemilik (`ADMIN`)** and **Kasir (`KASIR`)** at any time from the top sandbox bar to verify real-time RBAC enforcement. |
| **Safe Experimentation** | Process simulated POS transactions, modify inventory, generate official reports, and click **Reset** anytime to restore the initial dataset. |

---

### Desktop Experience

Designed for back-office management and high-throughput counter operations on laptops and desktop monitors, the desktop workspace pairs a persistent navigation sidebar and global quick-search (`⌘K`) with real-time KPI cards, interactive charts, and side-by-side POS cart controls.

#### 1. Real-Time Executive Dashboard
Provides store owners with an immediate operational snapshot: live daily revenue, transaction volume, critical/low-stock alerts, a 7-day sales performance chart, and top-performing products synced automatically across devices.

<p align="center">
  <img src="./docs/screenshots/desktop-dashboard.png" alt="SembakoSmart Desktop Executive Dashboard" width="100%" />
</p>

#### 2. Point of Sale (POS) & Fast Checkout
Engineered for speed at the register with instant search by product name, SKU, or barcode, category filtering, stock-level indicators, and a sticky cart panel supporting quantity controls, discounts, and multi-method checkout (`Cash`, `QRIS`, `Debit`).

<p align="center">
  <img src="./docs/screenshots/desktop-pos.png" alt="SembakoSmart Desktop Point of Sale Checkout" width="100%" />
</p>

#### 3. End-to-End Retail Operations Modules

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Interactive Sandbox Sign-In Portal</strong><br />
      <sub>Branded authentication gateway with one-click Owner (<code>ADMIN</code>) and Cashier (<code>KASIR</code>) sandbox entry—requiring no Google login or live credentials.</sub>
      <br /><br />
      <img src="./docs/screenshots/desktop-login.png" alt="SembakoSmart Desktop Sandbox Sign-In" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>Master Product &amp; Category Catalog</strong><br />
      <sub>Full catalog lifecycle management featuring composite SKU and batch order-date tracking, wholesale vs. retail margins, and automated stock-status badges.</sub>
      <br /><br />
      <img src="./docs/screenshots/desktop-products.png" alt="SembakoSmart Desktop Product Catalog" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Smart Stock Prediction</strong><br />
      <sub>30-day rolling demand analysis identifying critical SKUs, calculating recommended restock quantities, and linking directly to supplier purchase drafts.</sub>
      <br /><br />
      <img src="./docs/screenshots/desktop-forecast.png" alt="SembakoSmart Desktop Smart Stock Prediction" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>Inventory &amp; Stock Movement Ledger</strong><br />
      <sub>Real-time stock monitoring with one-click quick adjustments, structured Stock-In / Stock-Out / Stock Opname recording, and a chronological movement audit log.</sub>
      <br /><br />
      <img src="./docs/screenshots/desktop-inventory.png" alt="SembakoSmart Desktop Inventory Management" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Sales Analytics &amp; Official Audit Trail</strong><br />
      <sub>Filterable sales summaries by date range and payment method, official End-of-Day &amp; By-Request timestamped audit logs, receipt inspection, and Excel-ready CSV export.</sub>
      <br /><br />
      <img src="./docs/screenshots/desktop-reports.png" alt="SembakoSmart Desktop Sales Reports and Audit Trail" width="100%" />
    </td>
    <td width="50%" valign="top">
      <strong>Users &amp; Role-Based Access Control (RBAC)</strong><br />
      <sub>Strict 1-Owner governance model with granular per-module permission switches for Cashier accounts and real-time access enforcement.</sub>
      <br /><br />
      <img src="./docs/screenshots/desktop-rbac.png" alt="SembakoSmart Desktop Users and RBAC Management" width="100%" />
    </td>
  </tr>
</table>

---

### Mobile Phone Experience (PWA & Android Capacitor)

Built with a **Mobile-First Dual-UI** architecture, SembakoSmart adapts seamlessly to smartphones—whether accessed via mobile browser, installed as a Progressive Web App (PWA), or packaged as a native Android APK with Capacitor. Key workflows remain thumb-friendly through stacked metric cards, a streamlined top header, and an evenly balanced bottom navigation bar with an expandable drawer for secondary modules.

<table>
  <tr>
    <td align="center" width="33%" valign="top">
      <strong>Sandbox Sign-In</strong><br />
      <sub>One-tap Owner &amp; Cashier demo entry optimized for mobile viewports.</sub>
      <br /><br />
      <img src="./docs/screenshots/mobile-login.png" alt="SembakoSmart Mobile Sandbox Sign-In" width="240" />
    </td>
    <td align="center" width="33%" valign="top">
      <strong>Executive Dashboard</strong><br />
      <sub>Real-time revenue, transaction KPIs, and critical stock alerts on the go.</sub>
      <br /><br />
      <img src="./docs/screenshots/mobile-dashboard.png" alt="SembakoSmart Mobile Executive Dashboard" width="240" />
    </td>
    <td align="center" width="33%" valign="top">
      <strong>Mobile POS / Cashier</strong><br />
      <sub>Touch-optimized product cards with live item badges and instant cart additions.</sub>
      <br /><br />
      <img src="./docs/screenshots/mobile-pos.png" alt="SembakoSmart Mobile POS Cashier" width="240" />
    </td>
  </tr>
  <tr>
    <td align="center" width="33%" valign="top">
      <strong>Smart Stock Prediction</strong><br />
      <sub>Actionable low-stock counters and restock priorities from any aisle.</sub>
      <br /><br />
      <img src="./docs/screenshots/mobile-forecast.png" alt="SembakoSmart Mobile Stock Prediction" width="240" />
    </td>
    <td align="center" width="33%" valign="top">
      <strong>Inventory Management</strong><br />
      <sub>Mobile-ready stock tracking and instant movement recording during stock opname.</sub>
      <br /><br />
      <img src="./docs/screenshots/mobile-inventory.png" alt="SembakoSmart Mobile Inventory Management" width="240" />
    </td>
    <td align="center" width="33%" valign="top">
      <strong>Sales Reports &amp; Audit</strong><br />
      <sub>Full access to End-of-Day closing, By-Request logs, and CSV exports on mobile.</sub>
      <br /><br />
      <img src="./docs/screenshots/mobile-reports.png" alt="SembakoSmart Mobile Sales Reports" width="240" />
    </td>
  </tr>
</table>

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
git clone https://github.com/lyeiz/Sembako-Smart.git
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
│   ├── demo/                # Isolated in-memory interactive sandbox (8 modules)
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

- **Bayu Samudra B** ([@lyeiz](https://github.com/lyeiz)) — Project Manager & Full-Stack / Backend Lead
- **Muhamad Viqi** ([@muhviqii](https://github.com/muhviqii)) — Front-End & Mobile App Developer
- **Muhammad Hafiz Azvi** ([@muhammadhafizazvi-a11y](https://github.com/muhammadhafizazvi-a11y)) — UI/UX Designer

---

## License

This project is built for real-world retail deployment and academic portfolio demonstration.
