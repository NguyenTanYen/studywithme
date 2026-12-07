// Admin xin URL để trình duyệt tải file trực tiếp lên kho lưu trữ
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { ALLOWED_EXTENSIONS } from "@/lib/constants";
import { fileExtension } from "@/lib/utils";
import { MAX_UPLOAD_BYTES, buildFileKey, getUploadUrl } from "@/lib/storage";

const schema = z.object({
  fileName: z.string().min(1).max(255),
  contentType: z.string().max(150),
  size: z.number().int().positive(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  const { fileName, size } = parsed.data;
  const contentType = parsed.data.contentType || "application/octet-stream";
  if (!ALLOWED_EXTENSIONS.includes(fileExtension(fileName))) {
    return NextResponse.json({ error: `Định dạng không được hỗ trợ. Cho phép: ${ALLOWED_EXTENSIONS.join(", ")}` }, { status: 400 });
  }
  if (size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: `File vượt quá ${Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} MB` }, { status: 400 });
  }

  const key = buildFileKey(fileName);
  const url = await getUploadUrl(key, contentType);
  return NextResponse.json({ key, url, contentType });
}
