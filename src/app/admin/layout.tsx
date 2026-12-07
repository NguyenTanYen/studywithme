import Link from "next/link";
import { Logo } from "@/components/Logo";
import { IconBook, IconGrid, IconTag, IconUpload, IconUsers, IconArrowRight } from "@/components/icons";

export const metadata = { title: { default: "Quản trị", template: "%s | Quản trị" } };

const MENU = [
  { href: "/admin", label: "Tổng quan", icon: IconGrid },
  { href: "/admin/tai-lieu", label: "Tài liệu", icon: IconBook },
  { href: "/admin/tai-lieu/moi", label: "Đăng tài liệu", icon: IconUpload },
  { href: "/admin/mon-hoc", label: "Môn học", icon: IconTag },
  { href: "/admin/nguoi-dung", label: "Người dùng", icon: IconUsers },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-line bg-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center px-5"><Logo /></div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {MENU.map((m) => (
            <Link key={m.href} href={m.href} className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-700">
              <m.icon width={18} height={18} /> {m.label}
            </Link>
          ))}
          <Link href="/" className="mt-0 flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-surface lg:mt-6">
            <IconArrowRight width={18} height={18} /> Về trang web
          </Link>
        </nav>
      </aside>
      <div className="min-w-0 p-4 sm:p-8">{children}</div>
    </div>
  );
}
