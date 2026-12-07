import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { DocType } from "@/db/schema";
import { DOC_TYPES, GRADES, GRADE_LEVELS, DOC_TYPE_LABEL, isValidGrade } from "@/lib/constants";
import { getSubjects, listDocuments } from "@/lib/queries";
import { DocCard, DocGridSkeleton } from "@/components/DocCard";
import { Pagination } from "@/components/Pagination";
import { AutoSubmitSelect } from "@/components/AutoSubmitSelect";
import { IconSearch } from "@/components/icons";

export const metadata: Metadata = { title: "Thư viện tài liệu" };

type SP = Record<string, string | string[] | undefined>;

function parseFilters(sp: SP) {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? "";
  const grade = Number(one("lop"));
  const subjectId = Number(one("mon"));
  const type = one("loai") as DocType;
  return {
    grade: isValidGrade(grade) ? grade : undefined,
    subjectId: subjectId > 0 ? subjectId : undefined,
    type: DOC_TYPES.some((t) => t.value === type) ? type : undefined,
    q: one("q").trim().slice(0, 100) || undefined,
    page: Math.max(1, Number(one("trang")) || 1),
  };
}

export default function LibraryPage({ searchParams }: PageProps<"/tai-lieu">) {
  return (
    <div className="container-x py-10">
      <Suspense fallback={<LibrarySkeleton />}>
        <Library searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function LibrarySkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <div className="skeleton h-96" />
      <div><div className="skeleton mb-6 h-10 w-72" /><DocGridSkeleton /></div>
    </div>
  );
}

async function Library({ searchParams }: { searchParams: Promise<SP> }) {
  const f = parseFilters(await searchParams);
  const [subjects, result] = await Promise.all([getSubjects(), listDocuments(f)]);

  const qs = (patch: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const merged = { lop: f.grade, mon: f.subjectId, loai: f.type, q: f.q, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "") p.set(k, String(v));
    const s = p.toString();
    return s ? `/tai-lieu?${s}` : "/tai-lieu";
  };

  const subjectName = subjects.find((s) => s.id === f.subjectId)?.name;
  const heading = [
    f.type ? DOC_TYPE_LABEL[f.type] : "Tất cả học liệu",
    subjectName,
    f.grade ? `Lớp ${f.grade}` : undefined,
  ].filter(Boolean).join(" · ");

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      {/* Bộ lọc */}
      <aside className="space-y-6">
        <form action="/tai-lieu" className="card space-y-4 p-5">
          <div>
            <label className="label" htmlFor="q">Từ khoá</label>
            <div className="relative">
              <IconSearch width={16} height={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input id="q" name="q" defaultValue={f.q} placeholder="Nhập tên tài liệu…" className="input pl-9" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="lop">Lớp</label>
            <AutoSubmitSelect id="lop" name="lop" defaultValue={f.grade ?? ""} className="input">
              <option value="">Tất cả các lớp</option>
              {GRADE_LEVELS.map((l) => (
                <optgroup key={l.key} label={l.label}>
                  {l.grades.map((g) => <option key={g} value={g}>Lớp {g}</option>)}
                </optgroup>
              ))}
            </AutoSubmitSelect>
          </div>
          <div>
            <label className="label" htmlFor="mon">Môn học</label>
            <AutoSubmitSelect id="mon" name="mon" defaultValue={f.subjectId ?? ""} className="input">
              <option value="">Tất cả môn</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </AutoSubmitSelect>
          </div>
          <div>
            <label className="label" htmlFor="loai">Loại</label>
            <AutoSubmitSelect id="loai" name="loai" defaultValue={f.type ?? ""} className="input">
              <option value="">Tất cả loại</option>
              {DOC_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </AutoSubmitSelect>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary flex-1">Lọc</button>
            <Link href="/tai-lieu" className="btn-outline">Xoá lọc</Link>
          </div>
        </form>

        <div className="card hidden p-5 lg:block">
          <div className="label">Chọn nhanh lớp</div>
          <div className="grid grid-cols-4 gap-1.5">
            {GRADES.map((g) => (
              <Link
                key={g}
                href={qs({ lop: f.grade === g ? undefined : g, trang: undefined })}
                className={`rounded-lg py-1.5 text-center text-sm font-semibold ${f.grade === g ? "bg-brand-600 text-white" : "bg-surface hover:bg-brand-50"}`}
              >
                {g}
              </Link>
            ))}
          </div>
        </div>
      </aside>

      {/* Kết quả */}
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">{heading}</h1>
            <p className="mt-1 text-sm text-muted">
              {result.total.toLocaleString("vi-VN")} kết quả{f.q ? <> cho “<b className="text-ink">{f.q}</b>”</> : null}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Link href={qs({ loai: undefined, trang: undefined })} className={!f.type ? "btn-primary btn-sm" : "btn-outline btn-sm"}>Tất cả</Link>
            {DOC_TYPES.map((t) => (
              <Link key={t.value} href={qs({ loai: t.value, trang: undefined })} className={f.type === t.value ? "btn-primary btn-sm" : "btn-outline btn-sm"}>
                {t.label}
              </Link>
            ))}
          </div>
        </div>

        {result.items.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {result.items.map((d) => <DocCard key={d.id} doc={d} />)}
          </div>
        ) : (
          <div className="card p-12 text-center">
            <p className="font-semibold">Không tìm thấy tài liệu phù hợp</p>
            <p className="mt-1 text-sm text-muted">Thử bỏ bớt bộ lọc hoặc dùng từ khoá khác.</p>
          </div>
        )}
        <Pagination page={result.page} totalPages={result.totalPages} makeHref={(p) => qs({ trang: p > 1 ? p : undefined })} />
      </section>
    </div>
  );
}
