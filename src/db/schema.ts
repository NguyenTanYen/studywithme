import {
  pgTable, pgEnum, uuid, text, varchar, integer, smallint, boolean, timestamp, serial, bigint, index,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("user_role", ["admin", "user"]);
export const userStatusEnum = pgEnum("user_status", ["active", "locked"]);
export const docTypeEnum = pgEnum("document_type", ["tai_lieu", "slide", "de_thi"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("user"),
  status: userStatusEnum("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    grade: smallint("grade").notNull(), // 1..12
    subjectId: integer("subject_id").notNull().references(() => subjects.id, { onDelete: "restrict" }),
    type: docTypeEnum("type").notNull(),
    fileKey: text("file_key").notNull(),
    fileName: varchar("file_name", { length: 255 }).notNull(),
    fileSize: bigint("file_size", { mode: "number" }).notNull(),
    mimeType: varchar("mime_type", { length: 150 }).notNull(),
    isPublished: boolean("is_published").notNull().default(true),
    viewCount: integer("view_count").notNull().default(0),
    downloadCount: integer("download_count").notNull().default(0),
    uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("documents_grade_idx").on(t.grade),
    index("documents_subject_idx").on(t.subjectId),
    index("documents_type_idx").on(t.type),
    index("documents_created_idx").on(t.createdAt),
  ],
);

export type User = typeof users.$inferSelect;
export type Subject = typeof subjects.$inferSelect;
export type Document = typeof documents.$inferSelect;
export type DocType = (typeof docTypeEnum.enumValues)[number];
