// Cấp quyền xem/tải file: chỉ user đã đăng nhập (đang hoạt động) mới nhận được file
import { NextResponse, type NextRequest } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { driver, getSignedReadUrl, localFileResponse } from "@/lib/storage";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest, ctx: RouteContext<"/api/files/[id]">) {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(new URL(`/dang-nhap?next=/tai-lieu/${id}`, req.url));
  }
  if (!UUID_RE.test(id)) return new NextResponse("Không tìm thấy", { status: 404 });

  const isAdmin = user.role === "admin";
  const [doc] = await db
    .select()
    .from(documents)
    .where(isAdmin ? eq(documents.id, id) : and(eq(documents.id, id), eq(documents.isPublished, true)))
    .limit(1);
  if (!doc) return new NextResponse("Không tìm thấy", { status: 404 });

  const download = req.nextUrl.searchParams.get("download") === "1";
  if (download) {
    await db.update(documents).set({ downloadCount: sql`${documents.downloadCount} + 1` }).where(eq(documents.id, id));
  }

  if (driver === "s3") {
    const url = await getSignedReadUrl(doc.fileKey, doc.fileName, download);
    return NextResponse.redirect(url, { headers: { "Cache-Control": "private, no-store" } });
  }
  try {
    return await localFileResponse(doc.fileKey, doc.fileName, doc.mimeType, download);
  } catch {
    return new NextResponse("File không còn tồn tại trên máy chủ", { status: 404 });
  }
}
