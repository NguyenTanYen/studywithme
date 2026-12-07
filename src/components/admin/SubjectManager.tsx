"use client";

import { useActionState, useState } from "react";
import { deleteSubject, saveSubject } from "@/app/actions/admin";

type Row = { id: number; name: string; sortOrder: number; docs: number };

export function SubjectManager({ rows }: { rows: Row[] }) {
  const [state, action, pending] = useActionState(saveSubject, undefined);
  const [delState, delAction] = useActionState(deleteSubject, undefined);
  const [editing, setEditing] = useState<Row | null>(null);
  const msg = delState ?? state;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
            <tr><th className="px-4 py-3">Thứ tự</th><th className="px-4 py-3">Môn học</th><th className="px-4 py-3">Số tài liệu</th><th className="px-4 py-3 text-right">Thao tác</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2.5 text-muted">{r.sortOrder}</td>
                <td className="px-4 py-2.5 font-medium">{r.name}</td>
                <td className="px-4 py-2.5">{r.docs}</td>
                <td className="px-4 py-2.5">
                  <div className="flex justify-end gap-1.5">
                    <button type="button" className="btn-outline btn-sm" onClick={() => setEditing(r)}>Sửa</button>
                    <form action={delAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <button
                        className="btn-danger btn-sm"
                        disabled={r.docs > 0}
                        title={r.docs > 0 ? "Môn đang có tài liệu, không thể xoá" : undefined}
                        onClick={(e) => { if (!confirm(`Xoá môn "${r.name}"?`)) e.preventDefault(); }}
                      >
                        Xoá
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form key={editing?.id ?? "new"} action={action} className="card h-fit space-y-4 p-6">
        <h2 className="font-bold">{editing ? `Sửa: ${editing.name}` : "Thêm môn học"}</h2>
        {msg?.error && <div className="alert-error">{msg.error}</div>}
        {msg?.success && <div className="alert-success">{msg.success}</div>}
        <input type="hidden" name="id" value={editing?.id ?? ""} />
        <div>
          <label className="label" htmlFor="name">Tên môn</label>
          <input id="name" name="name" required minLength={2} defaultValue={editing?.name} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="sortOrder">Thứ tự hiển thị</label>
          <input id="sortOrder" name="sortOrder" type="number" min={0} max={999} defaultValue={editing?.sortOrder ?? rows.length + 1} className="input" />
        </div>
        <div className="flex gap-2">
          <button disabled={pending} className="btn-primary flex-1">{pending ? "Đang lưu…" : editing ? "Lưu" : "Thêm"}</button>
          {editing && <button type="button" className="btn-outline" onClick={() => setEditing(null)}>Huỷ</button>}
        </div>
      </form>
    </div>
  );
}
