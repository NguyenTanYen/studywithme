import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getDocument, incrementView, listDocuments } from "@/lib/queries";
import { driver, getSignedReadUrl } from "@/lib/storage";
import { DOC_TYPE_LABEL } from "@/lib/constants";
import { fileExtension, formatBytes, formatDate } from "@/lib/utils";
import { DocCard, TYPE_STYLE } from "@/components/DocCard";
import { IconDownload, IconEye, IconLock } from "@/components/icons";

const OFFICE_EXT = ["doc", "docx", "ppt", "pptx", "xls", "xlsx"];
const IMAGE_EXT = ["png", "jpg", "jpeg"];

export default function DocumentPage({ params }: PageProps<"/tai-lieu/[id]">) {
  return (
    <div className="container-x py-10">
      <Suspense fallback={<div className="space-y-4"><div className="skeleton h-10 w-2/3" /><div className="skeleton h-[70vh]" /></div>}>
        <DocumentDetail params={params} />
      </Suspense>
    </div>
  );
}

async function DocumentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const doc = await getDocument(id, user?.role === "admin");
  if (!doc) notFound();
  if (user) await incrementView(doc.id);

  const ext = fileExtension(doc.fileName);
  const s = TYPE_STYLE[doc.type];
  const Icon = s.icon;

  return (
    <>
      <nav className="mb-4 text-sm text-muted">
        <Link href="/tai-lieu" className="hover:text-brand-700">Thư viện</Link>
        <span className="mx-2">/</span>
        <Link href={`/tai-lieu?lop=${doc.grade}`} className="hover:text-brand-700">Lớp {doc.grade}</Link>
        <span className="mx-2">/</span>
        <Link href={`/tai-lieu?lop=${doc.grade}&mon=${doc.subjectId}`} className="hover:text-brand-700">{doc.subjectName}</Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <div className="flex items-start gap-4">
            <span className={`hidden size-14 shrink-0 place-items-center rounded-2xl sm:grid ${s.tile}`}><Icon width={26} height={26} /></span>
            <div>
              <div className="flex flex-wrap gap-1.5">
                <span className={`badge ${s.badge}`}>{DOC_TYPE_LABEL[doc.type]}</span>
                <span className="badge bg-brand-50 text-brand-700">Lớp {doc.grade}</span>
                <span className="badge bg-slate-100 text-slate-600">{doc.subjectName}</span>
                {!doc.isPublished && <span className="badge bg-red-50 text-red-700">Đang ẩn</span>}
              </div>
              <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{doc.title}</h1>
            </div>
          </div>
          {doc.description && <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-700">{doc.description}</p>}

          <div className="mt-6">
            {user ? (
              <Viewer id={doc.id} ext={ext} fileKey={doc.fileKey} fileName={doc.fileName} />
            ) : (
              <div className="card flex flex-col items-center px-6 py-16 text-center">
                <span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700"><IconLock width={26} height={26} /></span>
                <h2 className="mt-4 text-lg font-bold">Đăng nhập để xem tài liệu</h2>
                <p className="mt-1 max-w-md text-sm text-muted">Tài liệu hoàn toàn miễn phí. Bạn chỉ cần có tài khoản để xem trực tuyến và tải về.</p>
                <div className="mt-6 flex gap-2">
                  <Link href={`/dang-nhap?next=/tai-lieu/${doc.id}`} className="btn-primary">Đăng nhập</Link>
                  <Link href={`/dang-ky?next=/tai-lieu/${doc.id}`} className="btn-outline">Tạo tài khoản</Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <dl className="space-y-3 text-sm">
              <Row k="Tên file" v={<span className="break-all">{doc.fileName}</span>} />
              <Row k="Định dạng" v={ext.toUpperCase() || "—"} />
              <Row k="Dung lượng" v={formatBytes(doc.fileSize)} />
              <Row k="Ngày đăng" v={formatDate(doc.createdAt)} />
              <Row k="Lượt xem" v={<span className="inline-flex items-center gap-1"><IconEye width={14} height={14} />{doc.viewCount + (user ? 1 : 0)}</span>} />
              <Row k="Lượt tải" v={<span className="inline-flex items-center gap-1"><IconDownload width={14} height={14} />{doc.downloadCount}</span>} />
            </dl>
            {user ? (
              <a href={`/api/files/${doc.id}?download=1`} className="btn-primary mt-5 w-full">
                <IconDownload width={18} height={18} /> Tải xuống
              </a>
            ) : (
              <Link href={`/dang-nhap?next=/tai-lieu/${doc.id}`} className="btn-outline mt-5 w-full">
                <IconLock width={16} height={16} /> Đăng nhập để tải
              </Link>
            )}
            {user?.role === "admin" && (
              <Link href={`/admin/tai-lieu/${doc.id}`} className="btn-ghost mt-2 w-full">Sửa tài liệu này</Link>
            )}
          </div>
        </aside>
      </div>

      <Suspense fallback={null}>
        <Related id={doc.id} grade={doc.grade} subjectId={doc.subjectId} />
      </Suspense>
    </>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-muted">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}

async function Viewer({ id, ext, fileKey, fileName }: { id: string; ext: string; fileKey: string; fileName: string }) {
  const src = `/api/files/${id}`;
  const frame = "h-[75vh] w-full rounded-2xl border border-line bg-surface";
  if (ext === "pdf") return <iframe src={src} title={fileName} className={frame} />;
  if (IMAGE_EXT.includes(ext)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={fileName} className="w-full rounded-2xl border border-line" />;
  }
  if (OFFICE_EXT.includes(ext) && driver === "s3") {
    // Office Online Viewer cần URL công khai -> dùng link ký tạm thời 15 phút
    const signed = await getSignedReadUrl(fileKey, fileName, false, 900);
    return (
      <iframe
        src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(signed)}`}
        title={fileName}
        className={frame}
      />
    );
  }
  return (
    <div className="card px-6 py-14 text-center">
      <p className="font-semibold">Định dạng .{ext} chưa hỗ trợ xem trực tuyến</p>
      <p className="mt-1 text-sm text-muted">Vui lòng tải file về máy để xem.</p>
      <a href={`${src}?download=1`} className="btn-primary mt-5">Tải xuống</a>
    </div>
  );
}

async function Related({ id, grade, subjectId }: { id: string; grade: number; subjectId: number }) {
  const { items } = await listDocuments({ grade, subjectId }, 4);
  const others = items.filter((d) => d.id !== id).slice(0, 3);
  if (!others.length) return null;
  return (
    <section className="mt-14">
      <h2 className="mb-5 text-xl font-extrabold">Cùng lớp, cùng môn</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {others.map((d) => <DocCard key={d.id} doc={d} />)}
      </div>
    </section>
  );
}
