// Chỉ dùng khi STORAGE_DRIVER=local (chạy trên máy cá nhân)
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { driver, saveLocalFile } from "@/lib/storage";

export async function PUT(req: NextRequest) {
  if (driver !== "local") return NextResponse.json({ error: "Không khả dụng" }, { status: 404 });
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Không có quyền" }, { status: 403 });

  const key = req.nextUrl.searchParams.get("key");
  if (!key || !req.body) return NextResponse.json({ error: "Thiếu dữ liệu" }, { status: 400 });
  try {
    const size = await saveLocalFile(key, req.body);
    return NextResponse.json({ ok: true, size });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
