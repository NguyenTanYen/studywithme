// Chạy: npm run db:seed
// Tạo/ cập nhật tài khoản admin từ biến môi trường + danh sách môn học mặc định
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { users, subjects } from "../src/db/schema";

const DEFAULT_SUBJECTS = [
  "Toán", "Tiếng Việt", "Ngữ văn", "Tiếng Anh", "Khoa học", "Khoa học tự nhiên",
  "Vật lý", "Hóa học", "Sinh học", "Lịch sử", "Địa lý", "Lịch sử và Địa lý",
  "Tin học", "Công nghệ", "Giáo dục công dân", "Giáo dục kinh tế và pháp luật",
];

function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

async function main() {
  const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!DATABASE_URL) throw new Error("Thiếu DATABASE_URL");
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    throw new Error("Cần ADMIN_EMAIL và ADMIN_PASSWORD (>= 8 ký tự) trong file .env");
  }
  const pool = new Pool({ connectionString: DATABASE_URL });
  const db = drizzle(pool);

  const email = ADMIN_EMAIL.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) {
    await db.update(users).set({ role: "admin", status: "active", passwordHash }).where(eq(users.id, existing.id));
    console.log(`✔ Đã cập nhật admin: ${email}`);
  } else {
    await db.insert(users).values({ name: ADMIN_NAME || "Quản trị viên", email, passwordHash, role: "admin" });
    console.log(`✔ Đã tạo admin: ${email}`);
  }

  const values = DEFAULT_SUBJECTS.map((name, i) => ({ name, slug: slugify(name), sortOrder: i + 1 }));
  await db.insert(subjects).values(values).onConflictDoNothing({ target: subjects.slug });
  console.log(`✔ Đã khởi tạo ${values.length} môn học (bỏ qua môn đã tồn tại)`);

  await pool.end();
}
main().catch((e) => {
  console.error(e.message ?? e);
  process.exit(1);
});
