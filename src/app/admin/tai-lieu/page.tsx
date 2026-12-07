import Link from "next/link";
import { Suspense } from "react";
import type { DocType } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { getSubjects, listDocuments } from "@/lib/queries";
import { DOC_TYPES, DOC_TYPE_LABEL, GRADES, isValidGrade } from "@/lib/constants";
import { formatBytes, formatDate } from "@/lib/utils";
import { deleteDocument, togglePublish } from "@/app/actions/admin";
import { PageHead } from "@/components/admin/PageHead";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Pagination } from "@/components/Pagination";
import { AutoSubmitSelect } from "@/components/AutoSubmitSelect";

export const metadata = { title: "Tài liệu" };

export default function AdminDocs({ searchParams }: PageProps<"/admin/tai-lieu">) {
  return (
    <>
      <PageHead title="Quản lý tài liệu" action={<Link href="/admin/tai-lieu/moi" className="btn-primary">+ Đăng tài liệu</Link>} />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <DocsTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function DocsTable({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const grade = Number(one("lop"));
  const f = {
    grade: isValidGrade(grade) ? grade : undefined,
    subjectId: Number(one("mon")) || undefined,
    type: DOC_TYPES.some((t) => t.value === one("loai")) ? (one("loai") as DocType) : undefined,
    q: one("q").trim() || undefined,
    page: Math.max(1, Number(one("trang")) || 1),
    includeUnpublished: true,
  };
  const [subjects, r] = await Promise.all([getSubjects(), listDocuments(f, 20)]);
  const ok = one("ok");

  const href = (p: number) => {
    const u = new URLSearchParams();
    if (f.grade) u.set("lop", String(f.grade));
    if (f.subjectId) u.set("mon", String(f.subjectId));
    if (f.type) u.set("loai", f.type);
    if (f.q) u.set("q", f.q);
    if (p > 1) u.set("trang", String(p));
    return `/admin/tai-lieu?${u}`;
  };

  return (
    <div className="space-y-4">
      {ok && <div className="alert-success">{ok === "created" ? "Đã đăng tài liệu mới." : "Đã cập nhật tài liệu."}</div>}
      <form className="card flex flex-wrap gap-3 p-4">
        <input name="q" defaultValue={f.q} placeholder="Tìm theo tiêu đề…" className="input max-w-xs" />
        <AutoSubmitSelect name="lop" defaultValue={f.grade ?? ""} className="input w-auto">
          <option value="">Mọi lớp</option>
          {GRADES.map((g) => <option key={g} value={g}>Lớp {g}</option>)}
        </AutoSubmitSelect>
        <AutoSubmitSelect name="mon" defaultValue={f.subjectId ?? ""} className="input w-auto">
          <option value="">Mọi môn</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </AutoSubmitSelect>
        <AutoSubmitSelect name="loai" defaultValue={f.type ?? ""} className="input w-auto">
          <option value="">Mọi loại</option>
          {DOC_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </AutoSubmitSelect>
        <button className="btn-outline">Lọc</button>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Tiêu đề</th>
              <th className="px-4 py-3">Lớp / Môn</th>
              <th className="px-4 py-3">Loại</th>
              <th className="px-4 py-3">File</th>
              <th className="px-4 py-3">Xem / Tải</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {r.items.map((d) => (
              <tr key={d.id} className="align-top hover:bg-surface/60">
                <td className="max-w-xs px-4 py-3">
                  <Link href={`/tai-lieu/${d.id}`} className="font-medium hover:text-brand-700">{d.title}</Link>
                  <div className="text-xs text-muted">{formatDate(d.createdAt)}</div>
                </td>
                <td className="px-4 py-3">Lớp {d.grade}<div className="text-xs text-muted">{d.subjectName}</div></td>
                <td className="px-4 py-3">{DOC_TYPE_LABEL[d.type]}</td>
                <td className="px-4 py-3 text-xs text-muted">{formatBytes(d.fileSize)}</td>
                <td className="px-4 py-3">{d.viewCount} / {d.downloadCount}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${d.isPublished ? "bg-brand-50 text-brand-700" : "bg-slate-100 text-slate-600"}`}>
                    {d.isPublished ? "Công khai" : "Đang ẩn"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <Link href={`/admin/tai-lieu/${d.id}`} className="btn-outline btn-sm">Sửa</Link>
                    <form action={togglePublish}>
                      <input type="hidden" name="id" value={d.id} />
                      <button className="btn-outline btn-sm">{d.isPublished ? "Ẩn" : "Hiện"}</button>
                    </form>
                    <form action={deleteDocument}>
                      <input type="hidden" name="id" value={d.id} />
                      <ConfirmButton message={`Xoá vĩnh viễn "${d.title}" và file đính kèm? Không thể hoàn tác.`} className="btn-danger btn-sm">Xoá</ConfirmButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {!r.items.length && (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-muted">Không có tài liệu nào.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="text-sm text-muted">Tổng: {r.total} tài liệu</div>
      <Pagination page={r.page} totalPages={r.totalPages} makeHref={href} />
    </div>
  );
}
