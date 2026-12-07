// Lớp trừu tượng lưu trữ file: "local" (máy cá nhân) hoặc "s3" (Cloudflare R2, B2, S3...)
import "server-only";
import { randomUUID } from "crypto";
import path from "path";
import { promises as fs, createReadStream } from "fs";
import { Readable } from "stream";
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { fileExtension, slugify } from "./utils";

export type StorageDriver = "local" | "s3";
export const driver: StorageDriver = process.env.STORAGE_DRIVER === "s3" ? "s3" : "local";
export const MAX_UPLOAD_BYTES = Number(process.env.MAX_UPLOAD_MB || 50) * 1024 * 1024;

const LOCAL_DIR = path.join(process.cwd(), "uploads");

let s3: S3Client | null = null;
function getS3() {
  if (!s3) {
    s3 = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      // Bật khi nhà cung cấp chỉ hỗ trợ dạng endpoint/bucket/key (VD: Neon Object Storage)
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
      },
      // R2/B2 không hỗ trợ checksum mặc định mới của AWS SDK -> chỉ tính khi bắt buộc
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });
  }
  return s3;
}
const bucket = () => {
  const b = process.env.S3_BUCKET;
  if (!b) throw new Error("Thiếu S3_BUCKET");
  return b;
};

/** Tạo key duy nhất: documents/2026/12/<uuid>-<ten-file>.pdf */
export function buildFileKey(originalName: string) {
  const ext = fileExtension(originalName);
  const base = slugify(originalName.replace(/\.[^.]+$/, "")).slice(0, 60) || "file";
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `documents/${now.getFullYear()}/${month}/${randomUUID()}-${base}${ext ? "." + ext : ""}`;
}

function assertSafeKey(key: string) {
  if (!/^documents\/[\w\-./]+$/.test(key) || key.includes("..")) throw new Error("File key không hợp lệ");
}

/** URL để trình duyệt PUT file trực tiếp (không đi qua giới hạn body của serverless) */
export async function getUploadUrl(key: string, contentType: string) {
  assertSafeKey(key);
  if (driver === "s3") {
    const url = await getSignedUrl(
      getS3(),
      new PutObjectCommand({ Bucket: bucket(), Key: key, ContentType: contentType }),
      { expiresIn: 60 * 10 },
    );
    return url;
  }
  return `/api/admin/local-upload?key=${encodeURIComponent(key)}`;
}

/** Ghi file cho driver local (được gọi từ route /api/admin/local-upload) */
export async function saveLocalFile(key: string, body: ReadableStream<Uint8Array>) {
  assertSafeKey(key);
  const full = path.join(LOCAL_DIR, key);
  await fs.mkdir(path.dirname(full), { recursive: true });
  const chunks: Uint8Array[] = [];
  let total = 0;
  const reader = body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_UPLOAD_BYTES) throw new Error("File vượt quá dung lượng cho phép");
    chunks.push(value);
  }
  await fs.writeFile(full, Buffer.concat(chunks));
  return total;
}

/** Kiểm tra file đã thực sự được tải lên chưa, trả về kích thước */
export async function statFile(key: string): Promise<number | null> {
  assertSafeKey(key);
  try {
    if (driver === "s3") {
      const r = await getS3().send(new HeadObjectCommand({ Bucket: bucket(), Key: key }));
      return r.ContentLength ?? 0;
    }
    const s = await fs.stat(path.join(LOCAL_DIR, key));
    return s.size;
  } catch {
    return null;
  }
}

export async function deleteFile(key: string) {
  assertSafeKey(key);
  try {
    if (driver === "s3") {
      await getS3().send(new DeleteObjectCommand({ Bucket: bucket(), Key: key }));
    } else {
      await fs.unlink(path.join(LOCAL_DIR, key));
    }
  } catch {
    // bỏ qua nếu file không tồn tại
  }
}

function contentDisposition(fileName: string, asAttachment: boolean) {
  const ascii = fileName.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
  return `${asAttachment ? "attachment" : "inline"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

/** Link đọc file có thời hạn (chỉ cho driver s3) */
export async function getSignedReadUrl(key: string, fileName: string, asAttachment: boolean, expiresIn = 300) {
  assertSafeKey(key);
  return getSignedUrl(
    getS3(),
    new GetObjectCommand({
      Bucket: bucket(),
      Key: key,
      ResponseContentDisposition: contentDisposition(fileName, asAttachment),
    }),
    { expiresIn },
  );
}

/** Trả file trực tiếp cho driver local */
export async function localFileResponse(key: string, fileName: string, mimeType: string, asAttachment: boolean) {
  assertSafeKey(key);
  const full = path.join(LOCAL_DIR, key);
  const stat = await fs.stat(full);
  const stream = Readable.toWeb(createReadStream(full)) as ReadableStream;
  return new Response(stream, {
    headers: {
      "Content-Type": mimeType || "application/octet-stream",
      "Content-Length": String(stat.size),
      "Content-Disposition": contentDisposition(fileName, asAttachment),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
