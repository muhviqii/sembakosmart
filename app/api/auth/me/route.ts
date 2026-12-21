import { NextResponse } from "next/server";
import { getOrSyncCurrentUser } from "@/lib/auth-sync";

export async function GET() {
  try {
    const user = await getOrSyncCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Belum login" }, { status: 401 });
    }
    return NextResponse.json({ user });
  } catch (error) {
    console.error("Auth ME Error:", error);
    return NextResponse.json(
      { error: "Gagal memeriksa sesi pengguna" },
      { status: 500 }
    );
  }
}
