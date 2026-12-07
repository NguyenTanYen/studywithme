import Link from "next/link";
import { Suspense } from "react";
import { DOC_TYPES, DOC_TYPE_LABEL, GRADE_LEVELS } from "@/lib/constants";
import { getGradeCounts, getPublicStats, listDocuments } from "@/lib/queries";
import { formatDate } from "@/lib/utils";
import { DocCard, DocGridSkeleton, TYPE_STYLE } from "@/components/DocCard";
import { IconArrowRight, IconBook, IconExam, IconSearch, IconSlides, IconSpark } from "@/components/icons";

export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="bg-white py-20" id="khoi-lop">
        <div className="container-x">
          <SectionTitle eyebrow="Chọn theo lớp" title="12 khối lớp – từ Tiểu học đến THPT" />
          <Suspense fallback={<div className="skeleton h-72" />}>
            <GradeGrid />
          </Suspense>
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="container-x">
          <SectionTitle eyebrow="Loại học liệu" title="Đủ cả tài liệu, slide và đề thi" />
          <div className="grid gap-5 md:grid-cols-3">
            {DOC_TYPES.map((t, i) => {
              const s = TYPE_STYLE[t.value];
              const Icon = s.icon;
              return (
                <Link key={t.value} href={`/tai-lieu?loai=${t.value}`} className="card group relative overflow-hidden p-7 transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-900/10">
                  <span className="absolute right-5 top-4 font-[family-name:var(--font-display)] text-5xl font-bold text-brand-50 transition group-hover:text-brand-100">0{i + 1}</span>
                  <span className={`relative grid size-12 place-items-center rounded-2xl ${s.tile}`}><Icon /></span>
                  <h3 className="relative mt-5 text-xl font-bold">{t.label}</h3>
                  <p className="relative mt-1.5 text-sm text-muted">{t.description}</p>
                  <span className="relative mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                    Chi tiết <IconArrowRight width={16} height={16} className="transition group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <Steps />

      <section className="bg-white py-20">
        <div className="container-x">
          <div className="flex items-end justify-between gap-4">
            <SectionTitle eyebrow="Mới cập nhật" title="Tài liệu mới nhất" />
            <Link href="/tai-lieu" className="btn-outline mb-10 hidden sm:inline-flex">Xem tất cả <IconArrowRight width={16} height={16} /></Link>
          </div>
          <Suspense fallback={<DocGridSkeleton />}>
            <LatestDocs />
          </Suspense>
        </div>
      </section>

      <Roadmap />
    </>
  );
}

/* ---------------- HERO ---------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-sky-100 via-brand-50 to-white">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[40rem] rounded-full bg-sky-300/40 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 left-10 size-[30rem] rounded-full bg-brand-200/50 blur-3xl" />
      <div aria-hidden className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(#93c5fd_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />

      <div className="container-x relative grid items-center gap-12 py-16 lg:grid-cols-[1.15fr_1fr] lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700 shadow-sm ring-1 ring-brand-100 backdrop-blur">
            <span className="size-1.5 rounded-full bg-accent-400" /> Thư viện học liệu miễn phí
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.1] text-ink sm:text-6xl">
            Study<span className="text-gradient">With</span>Me
          </h1>
          <p className="mt-3 text-xl font-semibold text-ink/90 sm:text-2xl">
            Chủ đề: <span className="text-brand-700">“Tài liệu – Slide – Đề thi từ lớp 1 đến lớp 12”</span>
          </p>
          <p className="mt-4 max-w-xl leading-relaxed text-slate-600">
            Nơi gia sư và học sinh cùng lưu trữ, tra cứu học liệu theo từng lớp, từng môn. Đăng ký miễn phí là xem và tải được ngay.
          </p>

          <form action="/tai-lieu" className="mt-7 flex max-w-xl gap-2 rounded-2xl bg-white p-2 shadow-xl shadow-brand-900/10 ring-1 ring-brand-100">
            <label className="flex flex-1 items-center gap-2 px-2">
              <IconSearch className="text-brand-500" />
              <input name="q" placeholder="Tìm: phân số lớp 4, đề giữa kì Toán 9…" className="w-full bg-transparent py-2 text-sm outline-none" />
            </label>
            <button className="btn-navy">Tìm kiếm</button>
          </form>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/tai-lieu" className="btn-navy">Khám phá thư viện <IconArrowRight width={16} height={16} /></Link>
            <Link href="/dang-ky" className="btn-outline">Đăng ký miễn phí</Link>
          </div>

          <div className="mt-9">
            <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">Thư viện hiện có</div>
            <Suspense fallback={<div className="flex gap-3">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-[72px] w-20" />)}</div>}>
              <StatPills />
            </Suspense>
          </div>
        </div>

        <div className="relative hidden lg:block">
          <HeroArt />
          <Suspense fallback={null}>
            <LatestFloatCard />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

function HeroArt() {
  const tiles = [
    { i: IconBook, l: "Tài liệu", c: "bg-sky-100 text-sky-700" },
    { i: IconSlides, l: "Slide", c: "bg-brand-100 text-brand-700" },
    { i: IconExam, l: "Đề thi", c: "bg-amber-100 text-amber-700" },
  ];
  return (
    <div className="relative mx-auto aspect-square max-w-md">
      <div className="absolute inset-6 rotate-6 rounded-[2.5rem] bg-linear-to-br from-brand-500 to-sky-400 opacity-90" />
      <div className="absolute inset-6 -rotate-3 rounded-[2.5rem] bg-white/90 shadow-2xl shadow-brand-900/20 ring-1 ring-white backdrop-blur">
        <div className="flex h-full flex-col justify-center gap-4 p-10">
          {tiles.map((t) => (
            <div key={t.l} className="flex items-center gap-4 rounded-2xl bg-surface p-4">
              <span className={`grid size-12 place-items-center rounded-xl ${t.c}`}><t.i /></span>
              <div className="flex-1">
                <div className="font-[family-name:var(--font-display)] font-bold text-ink">{t.l}</div>
                <div className="mt-1.5 h-1.5 w-3/4 rounded bg-slate-200" />
              </div>
            </div>
          ))}
          <div className="grid grid-cols-6 gap-1.5 pt-2">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className={`grid h-8 place-items-center rounded-lg text-xs font-bold ${i < 5 ? "bg-sky-100 text-sky-700" : i < 9 ? "bg-brand-100 text-brand-700" : "bg-navy text-white"}`}>{i + 1}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

async function StatPills() {
  const s = await getPublicStats();
  const items = [
    { n: s.documents, l: "tài liệu" },
    { n: s.subjects, l: "môn học" },
    { n: 12, l: "khối lớp" },
    { n: s.users, l: "thành viên" },
  ];
  return (
    <div className="grid max-w-md grid-cols-4 gap-2 sm:gap-3">
      {items.map((i) => (
        <div key={i.l} className="rounded-2xl bg-navy px-4 py-3 text-center text-white shadow-lg shadow-navy/20">
          <div className="font-[family-name:var(--font-display)] text-2xl font-bold leading-none">{i.n.toLocaleString("vi-VN")}</div>
          <div className="mt-1 whitespace-nowrap text-[10px] text-brand-200 sm:text-[11px]">{i.l}</div>
        </div>
      ))}
    </div>
  );
}

async function LatestFloatCard() {
  const { items } = await listDocuments({ page: 1 }, 1);
  const d = items[0];
  if (!d) return null;
  return (
    <Link href={`/tai-lieu/${d.id}`} className="absolute -bottom-4 -left-6 w-80 rounded-2xl bg-white p-5 shadow-2xl shadow-brand-900/20 ring-1 ring-brand-100 transition hover:-translate-y-1">
      <div className="flex gap-4">
        <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-navy text-white">
          <div className="text-center leading-none">
            <div className="font-[family-name:var(--font-display)] text-xl font-bold">{formatDate(d.createdAt).slice(0, 2)}</div>
            <div className="mt-1 text-[10px] text-brand-200">{formatDate(d.createdAt).slice(3)}</div>
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-600">Mới cập nhật</div>
          <div className="mt-0.5 line-clamp-2 font-semibold leading-snug text-ink">{d.title}</div>
          <div className="mt-1 text-xs text-muted">{DOC_TYPE_LABEL[d.type]} · Lớp {d.grade} · {d.subjectName}</div>
        </div>
      </div>
    </Link>
  );
}

/* ---------------- SECTIONS ---------------- */

async function GradeGrid() {
  const counts = await getGradeCounts();
  const colors = ["from-sky-400 to-cyan-500", "from-brand-500 to-brand-700", "from-brand-700 to-navy"];
  return (
    <div className="space-y-8">
      {GRADE_LEVELS.map((level, li) => (
        <div key={level.key}>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted">{level.label}</h3>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {level.grades.map((g) => (
              <Link key={g} href={`/tai-lieu?lop=${g}`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10">
                <div className={`relative bg-linear-to-br ${colors[li]} px-4 py-5 text-white`}>
                  <div className="text-xs font-medium opacity-80">Lớp</div>
                  <div className="font-[family-name:var(--font-display)] text-3xl font-bold">{g}</div>
                  <IconArrowRight width={18} height={18} className="absolute bottom-4 right-4 opacity-0 transition group-hover:opacity-100" />
                </div>
                <div className="px-4 py-2.5 text-xs text-muted">{counts[g] ?? 0} tài liệu</div>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Steps() {
  const steps = [
    { t: "Đăng ký tài khoản", d: "Miễn phí, chỉ cần họ tên và email." },
    { t: "Chọn lớp & môn", d: "Lọc theo lớp 1–12, môn học và loại học liệu." },
    { t: "Xem trực tuyến", d: "Đọc PDF, slide ngay trên trình duyệt." },
    { t: "Tải về & ôn luyện", d: "Tải file để in hoặc dùng khi dạy kèm." },
  ];
  return (
    <section className="relative overflow-hidden bg-navy py-20 text-white">
      <div aria-hidden className="absolute -right-20 -top-20 size-96 rounded-full bg-brand-500/30 blur-3xl" />
      <div aria-hidden className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="container-x relative">
        <div className="mb-10">
          <div className="text-sm font-bold uppercase tracking-wider text-sky-300">Bắt đầu</div>
          <h2 className="mt-1 text-3xl font-bold sm:text-4xl">4 bước để dùng thư viện</h2>
        </div>
        <ol className="grid gap-5 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.t} className="relative rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <span className="grid size-11 place-items-center rounded-full bg-linear-to-br from-sky-400 to-brand-500 font-[family-name:var(--font-display)] text-lg font-bold">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{s.t}</h3>
              <p className="mt-1 text-sm text-brand-100/75">{s.d}</p>
              {i < steps.length - 1 && <span aria-hidden className="absolute -right-3 top-11 hidden h-px w-6 bg-sky-300/50 md:block" />}
            </li>
          ))}
        </ol>
        <Link href="/dang-ky" className="btn-accent mt-10">Đăng ký miễn phí ngay <IconArrowRight width={16} height={16} /></Link>
      </div>
    </section>
  );
}

async function LatestDocs() {
  const { items } = await listDocuments({ page: 1 }, 6);
  if (!items.length) {
    return <div className="card p-10 text-center text-muted">Chưa có tài liệu nào. Quản trị viên sẽ sớm cập nhật.</div>;
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((d) => <DocCard key={d.id} doc={d} />)}
    </div>
  );
}

function Roadmap() {
  return (
    <section className="bg-surface py-20">
      <div className="container-x">
        <div className="grid gap-6 rounded-3xl bg-white p-8 ring-1 ring-line md:grid-cols-[1fr_1.4fr] md:p-12">
          <div>
            <span className="badge bg-brand-50 text-brand-700">Lộ trình phát triển</span>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">Đang xây dựng thêm</h2>
            <p className="mt-3 text-muted">Các tính năng dưới đây chưa có trên hệ thống hiện tại và sẽ được bổ sung ở các phiên bản sau.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { i: IconSpark, t: "Trợ lý AI giải đáp", d: "Hỏi đáp kiến thức và hướng dẫn giải bài dựa trên tài liệu trong thư viện." },
              { i: IconExam, t: "Luyện đề trắc nghiệm", d: "Làm bài quiz theo đề có sẵn, chấm điểm tự động và xem đáp án chi tiết." },
            ].map((x) => (
              <div key={x.t} className="rounded-2xl bg-surface p-6">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-navy text-white"><x.i /></span>
                  <span className="badge bg-amber-100 text-amber-700">Sắp ra mắt</span>
                </div>
                <h3 className="mt-4 font-bold">{x.t}</h3>
                <p className="mt-1 text-sm text-muted">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-10">
      <div className="text-sm font-bold uppercase tracking-wider text-brand-600">{eyebrow}</div>
      <h2 className="mt-1 text-3xl font-bold sm:text-4xl">{title}</h2>
      <div className="mt-3 h-1 w-14 rounded-full bg-linear-to-r from-brand-600 to-sky-400" />
    </div>
  );
}
