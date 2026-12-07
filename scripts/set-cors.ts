// Chạy: npm run storage:cors
// Cho phép trình duyệt (trang admin) upload/tải file trực tiếp lên bucket bằng link ký tạm thời.
// Dùng được cho Backblaze B2, Cloudflare R2, Neon Object Storage, AWS S3 (đều hỗ trợ PutBucketCors).
import { S3Client, PutBucketCorsCommand, GetBucketCorsCommand } from "@aws-sdk/client-s3";

async function main() {
  const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, CORS_ORIGINS } = process.env;
  if (!S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    throw new Error("Thiếu S3_BUCKET / S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY trong .env");
  }
  const origins = (CORS_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean);

  const client = new S3Client({
    region: S3_REGION || "auto",
    endpoint: S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });

  await client.send(
    new PutBucketCorsCommand({
      Bucket: S3_BUCKET,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedOrigins: origins,
            AllowedMethods: ["GET", "PUT", "HEAD"],
            AllowedHeaders: ["*"],
            ExposeHeaders: ["ETag"],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    }),
  );
  const current = await client.send(new GetBucketCorsCommand({ Bucket: S3_BUCKET }));
  console.log("✔ Đã cấu hình CORS cho bucket", S3_BUCKET);
  console.log("  Các domain được phép:", current.CORSRules?.[0]?.AllowedOrigins?.join(", "));
}

main().catch((e) => {
  console.error("✖ Lỗi:", e.name, "-", e.message);
  process.exit(1);
});
