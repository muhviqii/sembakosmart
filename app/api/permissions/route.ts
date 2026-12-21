import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrSyncCurrentUser } from "@/lib/auth-sync";

export interface KasirPermissionsPayload {
  enabled: boolean;
  perms: Record<string, boolean>;
}

const SETTING_KEY = "kasir_permissions";

export const DEFAULT_KASIR_PERMISSIONS: KasirPermissionsPayload = {
  enabled: true,
  perms: {
    dashboard: true,
    kasir: true,
    produk: false,
    prediksi: false,
    stok: false,
    pembelian: false,
    laporan: false,
  },
};

function sanitizePermissions(input: unknown): KasirPermissionsPayload {
  const obj = (input && typeof input === "object" ? input : {}) as Partial<KasirPermissionsPayload>;
  const rawPerms = (obj.perms && typeof obj.perms === "object" ? obj.perms : {}) as Record<
    string,
    unknown
  >;

  return {
    enabled: typeof obj.enabled === "boolean" ? obj.enabled : DEFAULT_KASIR_PERMISSIONS.enabled,
    perms: {
      dashboard:
        typeof rawPerms.dashboard === "boolean"
          ? rawPerms.dashboard
          : DEFAULT_KASIR_PERMISSIONS.perms.dashboard,
      kasir:
        typeof rawPerms.kasir === "boolean"
          ? rawPerms.kasir
          : DEFAULT_KASIR_PERMISSIONS.perms.kasir,
      produk:
        typeof rawPerms.produk === "boolean"
          ? rawPerms.produk
          : DEFAULT_KASIR_PERMISSIONS.perms.produk,
      prediksi:
        typeof rawPerms.prediksi === "boolean"
          ? rawPerms.prediksi
          : DEFAULT_KASIR_PERMISSIONS.perms.prediksi,
      stok:
        typeof rawPerms.stok === "boolean"
          ? rawPerms.stok
          : DEFAULT_KASIR_PERMISSIONS.perms.stok,
      pembelian:
        typeof rawPerms.pembelian === "boolean"
          ? rawPerms.pembelian
          : DEFAULT_KASIR_PERMISSIONS.perms.pembelian,
      laporan:
        typeof rawPerms.laporan === "boolean"
          ? rawPerms.laporan
          : DEFAULT_KASIR_PERMISSIONS.perms.laporan,
    },
  };
}

export async function GET() {
  try {
    const current = await getOrSyncCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
    }

    const row = await prisma.appSetting.findUnique({
      where: { key: SETTING_KEY },
    });

    if (!row) {
      return NextResponse.json(DEFAULT_KASIR_PERMISSIONS);
    }

    try {
      const parsed = JSON.parse(row.value);
      return NextResponse.json(sanitizePermissions(parsed));
    } catch {
      return NextResponse.json(DEFAULT_KASIR_PERMISSIONS);
    }
  } catch (error) {
    console.error("Gagal memuat pengaturan hak akses:", error);
    return NextResponse.json(DEFAULT_KASIR_PERMISSIONS);
  }
}

export async function PUT(request: Request) {
  try {
    const current = await getOrSyncCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
    }
    if (current.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Hanya Pemilik Toko (ADMIN) yang dapat mengubah hak akses peran." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const clean = sanitizePermissions(body);

    await prisma.appSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: JSON.stringify(clean) },
      create: { key: SETTING_KEY, value: JSON.stringify(clean) },
    });

    return NextResponse.json({ ...clean, saved: true });
  } catch (error) {
    console.error("Gagal menyimpan pengaturan hak akses:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan hak akses" },
      { status: 500 }
    );
  }
}
