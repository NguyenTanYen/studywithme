"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, count, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { documents, subjects, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { deleteFile, statFile } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import type { FormState } from "./auth";

function invalidateAll() {
  revalidatePath("/", "layout");
}

/* ===================== TÀI LIỆU ===================== */

const docSchema = z.object({
  title: z.string().trim().min(3, "Tiêu đề tối thiểu 3 ký tự").max(255),
  description: z.string().trim().max(5000).optional().default(""),
  grade: z.coerce.number().int().min(1, "Chọn lớp").max(12),
  subjectId: z.coerce.number().int().positive("Chọn môn học"),
  type: z.enum(["tai_lieu", "slide", "de_thi"], { message: "Chọn loại tài liệu" }),
  isPublished: z.preprocess((v) => v === "on" || v === "true", z.boolean()),
});

const fileSchema = z.object({
  fileKey: z.string().min(1, "Vui lòng tải file lên"),
  fileName: z.string().min(1).max(255),
  mimeType: z.string().max(150).default("application/octet-stream"),
});

export async function createDocument(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const raw = Object.fromEntries(formData);
  const meta = docSchema.safeParse(raw);
  if (!meta.success) return { error: meta.error.issues[0].message };
  const file = fileSchema.safeParse(raw);
  if (!file.success) return { error: file.error.issues[0].message };

  // Xác minh file thật sự tồn tại trong kho và lấy kích thước thật (không tin số liệu từ client)
  const size = await statFile(file.data.fileKey);
  if (size === null) return { error: "Không tìm thấy file đã tải lên. Vui lòng tải lại." };

  await db.insert(documents).values({
    ...meta.data,
    description: meta.data.description || null,
    ...file.data,
    fileSize: size,
    uploadedBy: admin.id,
  });
  invalidateAll();
  redirect("/admin/tai-lieu?ok=created");
}

export async function updateDocument(id: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData);
  const meta = docSchema.safeParse(raw);
  if (!meta.success) return { error: meta.error.issues[0].message };

  const [current] = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  if (!current) return { error: "Tài liệu không tồn tại" };

  const update: Partial<typeof documents.$inferInsert> = {
    ...meta.data,
    description: meta.data.description || null,
    updatedAt: new Date(),
  };

  // Nếu admin thay file mới
  if (raw.fileKey && raw.fileKey !== current.fileKey) {
    const file = fileSchema.safeParse(raw);
    if (!file.success) return { error: file.error.issues[0].message };
    const size = await statFile(file.data.fileKey);
    if (size === null) return { error: "Không tìm thấy file mới đã tải lên" };
    Object.assign(update, file.data, { fileSize: size });
  }

  await db.update(documents).set(update).where(eq(documents.id, id));
  if (update.fileKey && update.fileKey !== current.fileKey) await deleteFile(current.fileKey);
  invalidateAll();
  redirect("/admin/tai-lieu?ok=updated");
}

export async function deleteDocument(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const [doc] = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  if (!doc) return;
  await db.delete(documents).where(eq(documents.id, id));
  await deleteFile(doc.fileKey);
  invalidateAll();
}

export async function togglePublish(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const [doc] = await db.select({ p: documents.isPublished }).from(documents).where(eq(documents.id, id)).limit(1);
  if (!doc) return;
  await db.update(documents).set({ isPublished: !doc.p, updatedAt: new Date() }).where(eq(documents.id, id));
  invalidateAll();
}

/* ===================== MÔN HỌC ===================== */

const subjectSchema = z.object({
  name: z.string().trim().min(2, "Tên môn tối thiểu 2 ký tự").max(100),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export async function saveSubject(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = subjectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const id = Number(formData.get("id") || 0);
  const slug = slugify(parsed.data.name);
  if (!slug) return { error: "Tên môn không hợp lệ" };

  const [dup] = await db
    .select({ id: subjects.id })
    .from(subjects)
    .where(id ? and(eq(subjects.slug, slug), ne(subjects.id, id)) : eq(subjects.slug, slug))
    .limit(1);
  if (dup) return { error: "Môn học này đã tồn tại" };

  if (id) await db.update(subjects).set({ ...parsed.data, slug }).where(eq(subjects.id, id));
  else await db.insert(subjects).values({ ...parsed.data, slug });
  invalidateAll();
  return { success: id ? "Đã cập nhật môn học" : "Đã thêm môn học" };
}

export async function deleteSubject(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const [{ n }] = await db.select({ n: count() }).from(documents).where(eq(documents.subjectId, id));
  if (n > 0) return { error: `Không thể xoá: môn này đang có ${n} tài liệu` };
  await db.delete(subjects).where(eq(subjects.id, id));
  invalidateAll();
  return { success: "Đã xoá môn học" };
}

/* ===================== NGƯỜI DÙNG ===================== */

async function guardOther(targetId: string) {
  const admin = await requireAdmin();
  if (admin.id === targetId) throw new Error("Không thể thao tác trên chính tài khoản của bạn");
  return admin;
}

export async function setUserStatus(formData: FormData) {
  const id = String(formData.get("id"));
  await guardOther(id);
  const status = formData.get("status") === "locked" ? "locked" : "active";
  await db.update(users).set({ status }).where(eq(users.id, id));
  invalidateAll();
}

export async function setUserRole(formData: FormData) {
  const id = String(formData.get("id"));
  await guardOther(id);
  const role = formData.get("role") === "admin" ? "admin" : "user";
  await db.update(users).set({ role }).where(eq(users.id, id));
  invalidateAll();
}

export async function deleteUser(formData: FormData) {
  const id = String(formData.get("id"));
  await guardOther(id);
  await db.delete(users).where(eq(users.id, id));
  invalidateAll();
}
