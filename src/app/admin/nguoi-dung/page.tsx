import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { listUsers } from "@/lib/queries";
import { formatDate } from "@/lib/utils";
import { deleteUser, setUserRole, setUserStatus } from "@/app/actions/admin";
import { PageHead } from "@/components/admin/PageHead";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Pagination } from "@/components/Pagination";

export const metadata = { title: "Người dùng" };

export default function UsersPage({ searchParams }: PageProps<"/admin/nguoi-dung">) {
  return (
    <>
      <PageHead title="Người dùng" desc="Khoá tài khoản để chặn đăng nhập và xem tài liệu ngay lập tức." />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <UsersTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function UsersTable({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Math.max(1, Number(sp.trang) || 1);
  const r = await listUsers(q || undefined, page);

  return (
    <div className="space-y-4">
      <form className="card flex gap-3 p-4">
        <input name="q" defaultValue={q} placeholder="Tìm theo tên hoặc email…" className="input max-w-sm" />
        <button className="btn-outline">Tìm</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Người dùng</th><th className="px-4 py-3">Vai trò</th><th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Ngày tạo</th><th className="px-4 py-3">Đăng nhập gần nhất</th><th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {r.items.map((u) => {
              const self = u.id === me.id;
              return (
                <tr key={u.id}>
                  <td className="px-4 py-3"><div className="font-medium">{u.name}{self && <span className="ml-1 text-xs text-muted">(bạn)</span>}</div><div className="text-xs text-muted">{u.email}</div></td>
                  <td className="px-4 py-3"><span className={`badge ${u.role === "admin" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"}`}>{u.role === "admin" ? "Admin" : "Thành viên"}</span></td>
                  <td className="px-4 py-3"><span className={`badge ${u.status === "active" ? "bg-brand-50 text-brand-700" : "bg-red-50 text-red-700"}`}>{u.status === "active" ? "Hoạt động" : "Đã khoá"}</span></td>
                  <td className="px-4 py-3 text-muted">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3 text-muted">{formatDate(u.lastLoginAt)}</td>
                  <td className="px-4 py-3">
                    {self ? <div className="text-right text-xs text-muted">—</div> : (
                      <div className="flex justify-end gap-1.5">
                        <form action={setUserStatus}>
                          <input type="hidden" name="id" value={u.id} />
                          <input type="hidden" name="status" value={u.status === "active" ? "locked" : "active"} />
                          <ConfirmButton message={u.status === "active" ? `Khoá tài khoản ${u.email}?` : `Mở khoá ${u.email}?`} className="btn-outline btn-sm">
                            {u.status === "active" ? "Khoá" : "Mở khoá"}
                          </ConfirmButton>
                        </form>
                        <form action={setUserRole}>
                          <input type="hidden" name="id" value={u.id} />
                          <input type="hidden" name="role" value={u.role === "admin" ? "user" : "admin"} />
                          <ConfirmButton message={u.role === "admin" ? `Thu hồi quyền admin của ${u.email}?` : `Cấp quyền admin cho ${u.email}?`} className="btn-outline btn-sm">
                            {u.role === "admin" ? "Bỏ admin" : "Cấp admin"}
                          </ConfirmButton>
                        </form>
                        <form action={deleteUser}>
                          <input type="hidden" name="id" value={u.id} />
                          <ConfirmButton message={`Xoá vĩnh viễn tài khoản ${u.email}? Không thể hoàn tác.`} className="btn-danger btn-sm">Xoá</ConfirmButton>
                        </form>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="text-sm text-muted">Tổng: {r.total} tài khoản</div>
      <Pagination page={r.page} totalPages={r.totalPages} makeHref={(p) => `/admin/nguoi-dung?${new URLSearchParams({ ...(q ? { q } : {}), ...(p > 1 ? { trang: String(p) } : {}) })}`} />
    </div>
  );
}
