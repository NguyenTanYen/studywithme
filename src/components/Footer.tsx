import Link from "next/link";
import { GRADE_LEVELS, SITE_TAGLINE } from "@/lib/constants";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-brand-950 text-brand-100">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-brand-200/80">
            {SITE_TAGLINE}. Nền tảng lưu trữ học liệu miễn phí — chỉ cần đăng ký tài khoản để xem và tải tài liệu.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">Khối lớp</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {GRADE_LEVELS.map((l) => (
              <li key={l.key}>
                <Link className="hover:text-white" href={`/tai-lieu?lop=${l.grades[0]}`}>
                  {l.label} (lớp {l.grades[0]}–{l.grades[l.grades.length - 1]})
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">Thư viện</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/tai-lieu?loai=tai_lieu">Tài liệu</Link></li>
            <li><Link className="hover:text-white" href="/tai-lieu?loai=slide">Slide bài giảng</Link></li>
            <li><Link className="hover:text-white" href="/tai-lieu?loai=de_thi">Đề thi – Kiểm tra</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-brand-200/70 sm:flex-row">
          <span>© 2026 StudyWithMe.</span>
          <span>Học liệu miễn phí cho gia sư và học sinh</span>
        </div>
      </div>
      <a href="#top" aria-label="Lên đầu trang" className="fixed bottom-5 right-5 z-40 grid size-11 place-items-center rounded-full bg-navy text-white shadow-xl shadow-navy/30 ring-2 ring-white transition hover:-translate-y-0.5 hover:bg-brand-700">↑</a>
    </footer>
  );
}
