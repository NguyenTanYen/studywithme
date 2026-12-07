import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getAdminStats, listDocuments } from "@/lib/queries";
import { DOC_TYPE_LABEL } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { PageHead } from "@/components/admin/PageHead";

export default function AdminHome() {
  return (
    <>
      <PageHead title="Tổng quan" desc="Số liệu thực tế từ cơ sở dữ liệu" action={<Link href="/admin/tai-lieu/moi" className="btn-primary">+ Đăng tài liệu</Link>} />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Dashboard />
      </Suspense>
    </>
  );
}

async function Dashboard() {
  await requireAdmin();
  const [s, latest] = await Promise.all([getAdminStats(), listDocuments({ includeUnpublished: true }, 5)]);
  const cards = [
    { l: "Tổng tài liệu", v: s.documents, sub: `${s.hidden} đang ẩn` },
    { l: "Người dùng", v: s.users, sub: `${s.locked} bị khoá` },
    { l: "Lượt xem", v: s.views, sub: "Cộng dồn mọi tài liệu" },
    { l: "Lượt tải", v: s.downloads, sub: "Cộng dồn mọi tài liệu" },
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.l} className="card p-5">
            <div className="text-sm text-muted">{c.l}</div>
            <div className="mt-1 text-3xl font-extrabold">{c.v.toLocaleString("vi-VN")}</div>
            <div className="mt-1 text-xs text-muted">{c.sub}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Tài liệu mới đăng</h2>
            <Link href="/admin/tai-lieu" className="text-sm font-semibold text-brand-700">Quản lý →</Link>
          </div>
          {latest.items.length ? (
            <ul className="divide-y divide-line">
              {latest.items.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <Link href={`/admin/tai-lieu/${d.id}`} className="truncate font-medium hover:text-brand-700">{d.title}</Link>
                  <span className="shrink-0 text-xs text-muted">{DOC_TYPE_LABEL[d.type]} · Lớp {d.grade} · {formatDate(d.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">Chưa có tài liệu.</p>}
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-bold">Theo loại</h2>
          <ul className="space-y-2 text-sm">
            {(["tai_lieu", "slide", "de_thi"] as const).map((t) => (
              <li key={t} className="flex justify-between"><span>{DOC_TYPE_LABEL[t]}</span><b>{s.byType.find((x) => x.type === t)?.n ?? 0}</b></li>
            ))}
          </ul>
          <h2 className="mb-3 mt-6 font-bold">Thành viên mới</h2>
          <ul className="space-y-2 text-sm">
            {s.recentUsers.map((u) => (
              <li key={u.id} className="flex justify-between gap-2"><span className="truncate">{u.name}</span><span className="shrink-0 text-xs text-muted">{formatDate(u.createdAt)}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
