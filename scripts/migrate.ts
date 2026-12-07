// Chạy: npm run db:migrate  (áp dụng các file SQL trong thư mục ./drizzle)
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  await pool.end();
  console.log("✔ Đã cập nhật cấu trúc database");
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
