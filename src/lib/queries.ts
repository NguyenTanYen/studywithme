import "server-only";
import { and, asc, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { documents, subjects, users, type DocType } from "@/db/schema";
import { PAGE_SIZE } from "./constants";

export type DocFilters = {
  grade?: number;
  subjectId?: number;
  type?: DocType;
  q?: string;
  page?: number;
  includeUnpublished?: boolean;
};

const docColumns = {
  id: documents.id,
  title: documents.title,
  description: documents.description,
  grade: documents.grade,
  type: documents.type,
  fileName: documents.fileName,
  fileSize: documents.fileSize,
  mimeType: documents.mimeType,
  isPublished: documents.isPublished,
  viewCount: documents.viewCount,
  downloadCount: documents.downloadCount,
  createdAt: documents.createdAt,
  subjectId: documents.subjectId,
  subjectName: subjects.name,
};

export type DocListItem = Awaited<ReturnType<typeof listDocuments>>["items"][number];

function escapeLike(s: string) {
  return s.replace(/[\\%_]/g, (m) => "\\" + m);
}

export async function listDocuments(f: DocFilters, pageSize = PAGE_SIZE) {
  const where: SQL[] = [];
  if (!f.includeUnpublished) where.push(eq(documents.isPublished, true));
  if (f.grade) where.push(eq(documents.grade, f.grade));
  if (f.subjectId) where.push(eq(documents.subjectId, f.subjectId));
  if (f.type) where.push(eq(documents.type, f.type));
  if (f.q) {
    const term = `%${escapeLike(f.q)}%`;
    where.push(or(ilike(documents.title, term), ilike(documents.description, term))!);
  }
  const cond = where.length ? and(...where) : undefined;
  const page = Math.max(1, f.page ?? 1);

  const [items, [{ total }]] = await Promise.all([
    db
      .select(docColumns)
      .from(documents)
      .innerJoin(subjects, eq(documents.subjectId, subjects.id))
      .where(cond)
      .orderBy(desc(documents.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ total: count() }).from(documents).where(cond),
  ]);
  return { items, total, page, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getDocument(id: string, includeUnpublished = false) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [doc] = await db
    .select({ ...docColumns, fileKey: documents.fileKey, updatedAt: documents.updatedAt })
    .from(documents)
    .innerJoin(subjects, eq(documents.subjectId, subjects.id))
    .where(includeUnpublished ? eq(documents.id, id) : and(eq(documents.id, id), eq(documents.isPublished, true)))
    .limit(1);
  return doc ?? null;
}

export async function incrementView(id: string) {
  await db.update(documents).set({ viewCount: sql`${documents.viewCount} + 1` }).where(eq(documents.id, id));
}

export async function getSubjects() {
  return db.select().from(subjects).orderBy(asc(subjects.sortOrder), asc(subjects.name));
}

export async function getSubjectsWithCount() {
  return db
    .select({
      id: subjects.id,
      name: subjects.name,
      slug: subjects.slug,
      sortOrder: subjects.sortOrder,
      docs: sql<number>`count(${documents.id})::int`,
    })
    .from(subjects)
    .leftJoin(documents, eq(documents.subjectId, subjects.id))
    .groupBy(subjects.id)
    .orderBy(asc(subjects.sortOrder), asc(subjects.name));
}

export async function getPublicStats() {
  const [[d], [s], [u]] = await Promise.all([
    db.select({ n: count() }).from(documents).where(eq(documents.isPublished, true)),
    db.select({ n: count() }).from(subjects),
    db.select({ n: count() }).from(users),
  ]);
  return { documents: d.n, subjects: s.n, users: u.n };
}

export async function getGradeCounts() {
  const rows = await db
    .select({ grade: documents.grade, n: count() })
    .from(documents)
    .where(eq(documents.isPublished, true))
    .groupBy(documents.grade);
  return Object.fromEntries(rows.map((r) => [r.grade, r.n])) as Record<number, number>;
}

export async function getAdminStats() {
  const [[docs], [hidden], [usersN], [locked], [views], byType, recentUsers] = await Promise.all([
    db.select({ n: count() }).from(documents),
    db.select({ n: count() }).from(documents).where(eq(documents.isPublished, false)),
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(users).where(eq(users.status, "locked")),
    db.select({
      v: sql<number>`coalesce(sum(${documents.viewCount}),0)::int`,
      d: sql<number>`coalesce(sum(${documents.downloadCount}),0)::int`,
    }).from(documents),
    db.select({ type: documents.type, n: count() }).from(documents).groupBy(documents.type),
    db.select({ id: users.id, name: users.name, email: users.email, createdAt: users.createdAt })
      .from(users).orderBy(desc(users.createdAt)).limit(5),
  ]);
  return {
    documents: docs.n, hidden: hidden.n, users: usersN.n, locked: locked.n,
    views: views.v, downloads: views.d, byType, recentUsers,
  };
}

export async function listUsers(q?: string, page = 1, pageSize = 20) {
  const cond = q
    ? or(ilike(users.name, `%${escapeLike(q)}%`), ilike(users.email, `%${escapeLike(q)}%`))
    : undefined;
  const [items, [{ total }]] = await Promise.all([
    db.select({
      id: users.id, name: users.name, email: users.email, role: users.role, status: users.status,
      createdAt: users.createdAt, lastLoginAt: users.lastLoginAt,
    }).from(users).where(cond).orderBy(desc(users.createdAt)).limit(pageSize).offset((page - 1) * pageSize),
    db.select({ total: count() }).from(users).where(cond),
  ]);
  return { items, total, page, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
