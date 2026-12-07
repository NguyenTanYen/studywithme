import Link from "next/link";
import type { DocType } from "@/db/schema";
import { DOC_TYPE_LABEL } from "@/lib/constants";
import { fileExtension, formatBytes, formatDate } from "@/lib/utils";
import { IconBook, IconDownload, IconExam, IconEye, IconSlides } from "./icons";

export const TYPE_STYLE: Record<DocType, { badge: string; icon: typeof IconBook; tile: string }> = {
  tai_lieu: { badge: "bg-sky-50 text-sky-700", icon: IconBook, tile: "bg-sky-100 text-sky-700" },
  slide: { badge: "bg-violet-50 text-violet-700", icon: IconSlides, tile: "bg-violet-100 text-violet-700" },
  de_thi: { badge: "bg-amber-50 text-amber-700", icon: IconExam, tile: "bg-amber-100 text-amber-700" },
};

type Props = {
  doc: {
    id: string; title: string; description: string | null; grade: number; type: DocType;
    fileName: string; fileSize: number; viewCount: number; downloadCount: number;
    createdAt: Date; subjectName: string;
  };
};

export function DocCard({ doc }: Props) {
  const s = TYPE_STYLE[doc.type];
  const Icon = s.icon;
  return (
    <Link
      href={`/tai-lieu/${doc.id}`}
      className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-900/5"
    >
      <div className="flex items-start gap-3">
        <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${s.tile}`}>
          <Icon />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            <span className={`badge ${s.badge}`}>{DOC_TYPE_LABEL[doc.type]}</span>
            <span className="badge bg-brand-50 text-brand-700">Lớp {doc.grade}</span>
            <span className="badge bg-slate-100 text-slate-600">{doc.subjectName}</span>
          </div>
          <h3 className="mt-2 line-clamp-2 font-semibold leading-snug text-ink group-hover:text-brand-700">{doc.title}</h3>
        </div>
      </div>
      {doc.description && <p className="mt-3 line-clamp-2 text-sm text-muted">{doc.description}</p>}
      <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted">
        <span className="uppercase">{fileExtension(doc.fileName)} · {formatBytes(doc.fileSize)}</span>
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1"><IconEye width={14} height={14} />{doc.viewCount}</span>
          <span className="flex items-center gap-1"><IconDownload width={14} height={14} />{doc.downloadCount}</span>
          <span>{formatDate(doc.createdAt)}</span>
        </span>
      </div>
    </Link>
  );
}

export function DocGridSkeleton({ n = 6 }: { n?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: n }).map((_, i) => <div key={i} className="skeleton h-44" />)}
    </div>
  );
}
