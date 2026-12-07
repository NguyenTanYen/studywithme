"use client";

import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import type { FormState } from "@/app/actions/auth";
import type { Subject, DocType } from "@/db/schema";
import { ALLOWED_EXTENSIONS, DOC_TYPES, GRADE_LEVELS } from "@/lib/constants";
import { formatBytes } from "@/lib/utils";
import { IconFile, IconUpload } from "@/components/icons";

type Initial = {
  title: string; description: string | null; grade: number; subjectId: number; type: DocType;
  isPublished: boolean; fileName: string; fileSize: number;
};

type Uploaded = { key: string; name: string; size: number; type: string };

export function DocumentForm({
  action, subjects, initial, maxMb,
}: {
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  subjects: Subject[];
  initial?: Initial;
  maxMb: number;
}) {
  const [state, formAction, saving] = useActionState(action, undefined);
  const [uploaded, setUploaded] = useState<Uploaded | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const uploading = progress !== null && progress < 100 && !uploaded;

  async function handleFile(file: File) {
    setUploadError(null);
    setUploaded(null);
    if (file.size > maxMb * 1024 * 1024) {
      setUploadError(`File vượt quá ${maxMb} MB`);
      return;
    }
    setProgress(0);
    try {
      const res = await fetch("/api/admin/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name, contentType: file.type, size: file.size }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không lấy được URL tải lên");

      // Dùng XHR để có tiến trình % (fetch chưa hỗ trợ upload progress)
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", data.url);
        xhr.setRequestHeader("Content-Type", data.contentType);
        xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Tải lên thất bại (HTTP ${xhr.status})`)));
        xhr.onerror = () => reject(new Error("Lỗi mạng hoặc CORS của bucket chưa cấu hình"));
        xhr.send(file);
      });
      setProgress(100);
      setUploaded({ key: data.key, name: file.name, size: file.size, type: data.contentType });
    } catch (e) {
      setProgress(null);
      setUploadError((e as Error).message);
    }
  }

  const isEdit = Boolean(initial);

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="card space-y-5 p-6">
        {state?.error && <div role="alert" className="alert-error">{state.error}</div>}
        <div>
          <label className="label" htmlFor="title">Tiêu đề *</label>
          <input id="title" name="title" required minLength={3} maxLength={255} defaultValue={initial?.title} className="input" placeholder="VD: Đề kiểm tra giữa học kì I – Toán 9" />
        </div>
        <div>
          <label className="label" htmlFor="description">Mô tả</label>
          <textarea id="description" name="description" rows={5} defaultValue={initial?.description ?? ""} className="input" placeholder="Nội dung chính, nguồn, có đáp án hay không…" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="grade">Lớp *</label>
            <select id="grade" name="grade" required defaultValue={initial?.grade ?? ""} className="input">
              <option value="" disabled>Chọn lớp</option>
              {GRADE_LEVELS.map((l) => (
                <optgroup key={l.key} label={l.label}>
                  {l.grades.map((g) => <option key={g} value={g}>Lớp {g}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="subjectId">Môn học *</label>
            <select id="subjectId" name="subjectId" required defaultValue={initial?.subjectId ?? ""} className="input">
              <option value="" disabled>Chọn môn</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="type">Loại *</label>
            <select id="type" name="type" required defaultValue={initial?.type ?? ""} className="input">
              <option value="" disabled>Chọn loại</option>
              {DOC_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isPublished" defaultChecked={initial?.isPublished ?? true} className="size-4 accent-brand-600" />
          Hiển thị công khai (bỏ chọn để lưu nháp / ẩn)
        </label>
      </div>

      <div className="space-y-4">
        <div className="card p-6">
          <div className="label">File tài liệu {isEdit ? "(để trống nếu giữ file cũ)" : "*"}</div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) handleFile(f);
            }}
            className="flex w-full flex-col items-center rounded-xl border-2 border-dashed border-line px-4 py-8 text-center transition hover:border-brand-400 hover:bg-brand-50"
          >
            <IconUpload className="text-brand-600" width={28} height={28} />
            <span className="mt-2 text-sm font-semibold">Bấm hoặc kéo thả file vào đây</span>
            <span className="mt-1 text-xs text-muted">{ALLOWED_EXTENSIONS.join(", ")} · tối đa {maxMb} MB</span>
          </button>
          <input
            ref={inputRef}
            type="file"
            hidden
            accept={ALLOWED_EXTENSIONS.map((e) => "." + e).join(",")}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = "";
            }}
          />

          {progress !== null && (
            <div className="mt-4">
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full bg-brand-500 transition-all" style={{ width: `${progress}%` }} />
              </div>
              <div className="mt-1 text-xs text-muted">{uploaded ? "Đã tải lên" : `Đang tải lên ${progress}%`}</div>
            </div>
          )}
          {uploadError && <div className="alert-error mt-3">{uploadError}</div>}

          {(uploaded || initial) && (
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-surface p-3 text-sm">
              <IconFile className="shrink-0 text-muted" />
              <div className="min-w-0">
                <div className="truncate font-medium">{uploaded?.name ?? initial?.fileName}</div>
                <div className="text-xs text-muted">
                  {formatBytes(uploaded?.size ?? initial?.fileSize ?? 0)} {uploaded && initial ? "· sẽ thay file cũ" : uploaded ? "· mới" : "· hiện tại"}
                </div>
              </div>
            </div>
          )}

          <input type="hidden" name="fileKey" value={uploaded?.key ?? ""} />
          <input type="hidden" name="fileName" value={uploaded?.name ?? ""} />
          <input type="hidden" name="mimeType" value={uploaded?.type ?? ""} />
        </div>

        <button disabled={saving || uploading || (!isEdit && !uploaded)} className="btn-primary w-full">
          {saving ? "Đang lưu…" : isEdit ? "Lưu thay đổi" : "Đăng tài liệu"}
        </button>
        <Link href="/admin/tai-lieu" className="btn-outline w-full">Huỷ</Link>
      </div>
    </form>
  );
}
