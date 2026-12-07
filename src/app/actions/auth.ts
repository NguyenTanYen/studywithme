"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, deleteSession, getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/utils";

// Hash giả để so sánh khi email không tồn tại (chống dò email qua thời gian phản hồi)
const DUMMY_HASH = "$2b$12$Q76/Bw3m10F90/OZIFwpk.434q/tCRZWQ6tY6nhm1Rks1kPA3cTGy";

export type FormState = { error?: string; success?: string; fields?: Record<string, string> } | undefined;

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự").max(120),
    email: z.string().trim().toLowerCase().email("Email không hợp lệ").max(255),
    password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự").max(100),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "Mật khẩu nhập lại không khớp", path: ["confirm"] });

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = registerSchema.safeParse(raw);
  const fields = { name: raw.name ?? "", email: raw.email ?? "" };
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };

  const { name, email, password } = parsed.data;
  const [exists] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (exists) return { error: "Email này đã được đăng ký", fields };

  const passwordHash = await bcrypt.hash(password, 12);
  const [u] = await db.insert(users).values({ name, email, passwordHash, lastLoginAt: new Date() }).returning();
  await createSession({ sub: u.id, role: u.role, name: u.name });
  redirect(safeNextPath(raw.next, "/tai-lieu"));
}

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email không hợp lệ"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = loginSchema.safeParse(raw);
  const fields = { email: raw.email ?? "" };
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };

  const [u] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);
  // So sánh cả khi không có user để thời gian phản hồi tương đương
  const ok = await bcrypt.compare(parsed.data.password, u?.passwordHash ?? DUMMY_HASH);
  if (!u || !ok) return { error: "Email hoặc mật khẩu không đúng", fields };
  if (u.status === "locked") return { error: "Tài khoản đã bị khoá. Vui lòng liên hệ quản trị viên.", fields };

  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, u.id));
  await createSession({ sub: u.id, role: u.role, name: u.name });
  const fallback = u.role === "admin" ? "/admin" : "/tai-lieu";
  redirect(safeNextPath(raw.next, fallback));
}

export async function logout() {
  await deleteSession();
  redirect("/");
}

const passwordSchema = z
  .object({
    current: z.string().min(1, "Nhập mật khẩu hiện tại"),
    password: z.string().min(8, "Mật khẩu mới tối thiểu 8 ký tự").max(100),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "Mật khẩu nhập lại không khớp" });

export async function changePassword(_: FormState, formData: FormData): Promise<FormState> {
  const me = await getCurrentUser();
  if (!me) redirect("/dang-nhap");
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const [u] = await db.select().from(users).where(eq(users.id, me.id)).limit(1);
  if (!u || !(await bcrypt.compare(parsed.data.current, u.passwordHash))) {
    return { error: "Mật khẩu hiện tại không đúng" };
  }
  await db.update(users).set({ passwordHash: await bcrypt.hash(parsed.data.password, 12) }).where(eq(users.id, me.id));
  return { success: "Đã đổi mật khẩu" };
}
