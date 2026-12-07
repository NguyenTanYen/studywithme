// Chạy: npm run storage:check
// Thử ghi -> đọc -> xoá 1 file nhỏ để chắc chắn key và bucket đã cấu hình đúng.
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

async function main() {
  const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
  const client = new S3Client({
    region: S3_REGION || "auto",
    endpoint: S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    credentials: { accessKeyId: S3_ACCESS_KEY_ID || "", secretAccessKey: S3_SECRET_ACCESS_KEY || "" },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  // Chẩn đoán định dạng key mà KHÔNG in giá trị bí mật
  const id = S3_ACCESS_KEY_ID || "";
  const secret = S3_SECRET_ACCESS_KEY || "";
  console.log(`• Endpoint: ${S3_ENDPOINT} | Region: ${S3_REGION} | Bucket: ${S3_BUCKET}`);
  console.log(`• Access Key ID: ${id.length} ký tự, bắt đầu "${id.slice(0, 3)}…"${/\s/.test(id) ? " (CÓ khoảng trắng!)" : ""}`);
  console.log(`• Secret Key: ${secret.length} ký tự${/\s/.test(secret) ? " (CÓ khoảng trắng!)" : ""}`);
  if (S3_ENDPOINT?.includes("backblazeb2.com")) {
    if (id.length === 12) console.log("⚠ Đây là Master Application Key – B2 không cho dùng key này với S3 API. Hãy tạo Application Key riêng.");
    else if (id.length !== 25) console.log("⚠ keyID của B2 thường dài 25 ký tự – kiểm tra lại có dán nhầm applicationKey vào S3_ACCESS_KEY_ID không.");
  }
  const Key = `documents/_kiem-tra-${Date.now()}.txt`;
  await client.send(new PutObjectCommand({ Bucket: S3_BUCKET, Key, Body: "xin chao", ContentType: "text/plain" }));
  console.log("✔ Ghi file thử: OK");
  const r = await client.send(new GetObjectCommand({ Bucket: S3_BUCKET, Key }));
  console.log("✔ Đọc file thử:", await r.Body?.transformToString());
  await client.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key }));
  console.log("✔ Xoá file thử: OK — kho lưu trữ hoạt động bình thường");
}
main().catch((e) => {
  console.error("✖ Lỗi:", e.name, "-", e.message);
  process.exit(1);
});
