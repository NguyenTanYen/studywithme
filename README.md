# StudyWithMe – Kho tài liệu gia sư (lớp 1–12)

Website lưu trữ tài liệu, slide bài giảng và đề thi từ lớp 1 đến lớp 12, **miễn phí**.
Người dùng phải **đăng ký / đăng nhập** mới xem và tải được file. Quản trị viên (admin) đăng tải và quản lý tài liệu, môn học, người dùng.

## 1. Công nghệ

| Lớp | Công nghệ |
|---|---|
| Frontend + Backend | Next.js 16 (App Router, Server Actions, Route Handlers), React 19, TypeScript |
| Giao diện | Tailwind CSS v4, font Be Vietnam Pro (self-host) |
| Database | PostgreSQL + Drizzle ORM |
| Xác thực | JWT (jose) lưu trong cookie httpOnly, mật khẩu băm bcrypt |
| Lưu file | Driver `local` (máy cá nhân) hoặc `s3` (Cloudflare R2 / Backblaze B2 / Supabase Storage / AWS S3) |

Deploy miễn phí đề xuất: **Vercel Hobby** (web) + **Neon** (PostgreSQL) + **Backblaze B2** (file).

## 2. Chức năng hiện có

**Khách:** xem trang chủ, thư viện, lọc theo lớp / môn / loại / từ khoá, xem thông tin tài liệu (không xem/tải được file).

**Thành viên:** đăng ký, đăng nhập, xem trực tuyến (PDF, ảnh; Word/PowerPoint/Excel qua Office Viewer khi dùng kho lưu trữ S3), tải xuống, đổi mật khẩu.

**Admin:**
- Tổng quan: số tài liệu, tài liệu ẩn, người dùng, tài khoản bị khoá, lượt xem/tải.
- Tài liệu: đăng mới (kéo thả, có % tiến trình), sửa, thay file, ẩn/hiện, xoá (xoá luôn file trong kho).
- Môn học: thêm, sửa, sắp thứ tự, xoá (chặn xoá môn đang có tài liệu).
- Người dùng: tìm kiếm, khoá/mở khoá (có hiệu lực ngay), cấp/thu hồi quyền admin, xoá.

## 3. Cơ chế bảo vệ file

1. File không bao giờ có link công khai cố định. Mọi lượt xem/tải đi qua `GET /api/files/:id`.
2. Route này kiểm tra phiên đăng nhập **và tra lại DB** (user bị khoá/xoá sẽ mất quyền ngay).
3. Khi hợp lệ: driver `s3` trả về link ký tạm thời 5 phút; driver `local` trả file trực tiếp.
4. Admin upload thẳng từ trình duyệt lên kho bằng presigned URL nên **không bị giới hạn 4.5 MB/request của Vercel**. Server kiểm tra lại file có thật trong kho (HEAD) và lấy dung lượng thật trước khi lưu DB.

## 4. Chạy trên máy cá nhân

Yêu cầu: Node.js 20+, PostgreSQL (hoặc dùng luôn database Neon).

```bash
npm install
cp .env.example .env          # rồi điền DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run db:migrate            # tạo bảng
npm run db:seed               # tạo admin + 16 môn học mặc định
npm run dev                   # http://localhost:3000
```

Tạo `AUTH_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

Khi chạy local để `STORAGE_DRIVER="local"`, file lưu ở thư mục `uploads/` (đã bị git bỏ qua).

## 5. Deploy miễn phí

### Bước 1 – Database Neon
1. Tạo tài khoản https://neon.com → tạo project (region Singapore cho gần Việt Nam).
2. Copy **connection string** (bản *pooled*) → đây là `DATABASE_URL`.
3. Trên máy bạn, điền `DATABASE_URL` đó vào `.env` rồi chạy `npm run db:migrate` và `npm run db:seed`.

### Bước 2 – Lưu file Backblaze B2 (miễn phí 10 GB, không cần thẻ)
1. Đăng ký https://www.backblaze.com/sign-up/cloud-storage → chọn region (VD: US West).
2. **Buckets → Create a Bucket**: tên `studywithme-<chuỗi riêng>` (tên phải duy nhất toàn cầu), **Files in Bucket: Private**, các mục khác để mặc định.
3. Ghi lại **Endpoint** của bucket (VD `s3.us-west-004.backblazeb2.com`).
4. **Application Keys → Add a New Application Key**: chỉ cho bucket vừa tạo, quyền **Read and Write** → lưu `keyID` và `applicationKey` (chỉ hiện 1 lần).
5. Điền vào `.env`: `S3_ENDPOINT=https://<endpoint>`, `S3_REGION=<us-west-004>`, `S3_BUCKET`, `S3_ACCESS_KEY_ID=<keyID>`, `S3_SECRET_ACCESS_KEY=<applicationKey>`.
6. Kiểm tra: `npm run storage:check` (ghi/đọc/xoá thử 1 file).
7. Sau khi có domain Vercel: đặt `CORS_ORIGINS="https://<domain>.vercel.app,http://localhost:3000"` rồi chạy `npm run storage:cors`.

> Dùng Cloudflare R2 (cần gắn thẻ) hoặc Neon Object Storage (đặt `S3_FORCE_PATH_STYLE="true"`) cũng chỉ cần đổi các biến `S3_*`.

### Bước 3 – Vercel
1. Đẩy code lên GitHub.
2. https://vercel.com → Add New Project → import repo (Framework: Next.js, giữ mặc định).
3. **Environment Variables:**

| Biến | Giá trị |
|---|---|
| `DATABASE_URL` | connection string Neon |
| `AUTH_SECRET` | chuỗi ngẫu nhiên ≥ 32 ký tự |
| `STORAGE_DRIVER` | `s3` |
| `S3_ENDPOINT` | `https://s3.<region>.backblazeb2.com` |
| `S3_REGION` | VD `us-west-004` |
| `S3_BUCKET` | tên bucket |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | keyID / applicationKey của B2 |
| `MAX_UPLOAD_MB` | `50` |

4. Deploy → đăng nhập bằng tài khoản admin đã seed.

> **Không** dùng `STORAGE_DRIVER=local` trên Vercel: ổ đĩa serverless là tạm thời, file sẽ mất.

### Giới hạn gói miễn phí (cần tự kiểm tra lại vì nhà cung cấp có thể đổi)
- Vercel Hobby: chỉ dùng cho dự án cá nhân, phi thương mại.
- Neon Free: ~0.5–1 GB dữ liệu (chỉ lưu metadata nên rất dư), tự “ngủ” khi rảnh và thức dậy khi có truy cập (lần đầu chậm ~1 giây).
- Backblaze B2 Free: 10 GB lưu trữ, không cần thẻ; băng thông tải xuống miễn phí tới 3 lần dung lượng đang lưu.

## 6. Cấu trúc thư mục

```
src/
├─ app/
│  ├─ (site)/              # Trang người dùng: trang chủ, thư viện, chi tiết, đăng nhập/ký, tài khoản
│  ├─ admin/               # Trang quản trị: tổng quan, tài liệu, môn học, người dùng
│  ├─ api/files/[id]/      # Cấp quyền xem/tải file (kiểm tra đăng nhập)
│  ├─ api/admin/           # Xin URL upload, upload local
│  └─ actions/             # Server Actions: auth.ts, admin.ts
├─ components/             # UI dùng chung + admin/
├─ db/schema.ts            # Bảng users, subjects, documents
├─ lib/                    # auth (DAL), session (JWT), storage, queries, constants
└─ proxy.ts                # Chặn sớm /admin, /tai-khoan khi chưa đăng nhập
drizzle/                   # File migration SQL
scripts/                   # migrate.ts, seed.ts
```

## 7. Mô hình dữ liệu

- `users` (id, name, email, password_hash, role: admin|user, status: active|locked, created_at, last_login_at)
- `subjects` (id, name, slug, sort_order)
- `documents` (id, title, description, grade 1–12, subject_id → subjects, type: tai_lieu|slide|de_thi, file_key, file_name, file_size, mime_type, is_published, view_count, download_count, uploaded_by → users, created_at, updated_at)

Khi đổi `src/db/schema.ts`: chạy `npm run db:generate` rồi `npm run db:migrate`.

## 8. Hướng mở rộng (chưa triển khai)

- **Quiz:** thêm bảng `quizzes` (gắn `document_id`), `questions`, `options`, `attempts`, `answers`; admin nhập câu hỏi/đáp án chuẩn, hệ thống chấm theo đáp án đã lưu (không để AI tự sinh đáp án chấm điểm).
- **AI giải đáp:** route `/api/ai/chat` gọi một LLM API, trả lời dựa trên nội dung tài liệu đã trích xuất (RAG, có thể dùng `pgvector` trên Neon). Cần lưu ý chi phí API.
- Giới hạn số lần đăng nhập sai (rate limit), quên mật khẩu qua email, xác minh email.
