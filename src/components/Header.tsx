import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { Logo } from "./Logo";
import { IconLogout, IconUser } from "./icons";

const NAV = [
  { href: "/", label: "Trang chủ" },
  { href: "/tai-lieu", label: "Thư viện" },
  { href: "/tai-lieu?loai=tai_lieu", label: "Tài liệu" },
  { href: "/tai-lieu?loai=slide", label: "Slide bài giảng" },
  { href: "/tai-lieu?loai=de_thi", label: "Đề thi" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-700">
              {n.label}
            </Link>
          ))}
        </nav>
        <Suspense fallback={<div className="skeleton h-9 w-40" />}>
          <UserMenu />
        </Suspense>
      </div>
      <nav className="container-x flex gap-1 overflow-x-auto pb-2 lg:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-brand-50">
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/dang-nhap" className="btn-ghost whitespace-nowrap px-3">Đăng nhập</Link>
        <Link href="/dang-ky" className="btn-primary whitespace-nowrap"><span className="sm:hidden">Đăng ký</span><span className="hidden sm:inline">Đăng ký miễn phí</span></Link>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      {user.role === "admin" && (
        <Link href="/admin" className="btn-accent btn-sm">Trang quản trị</Link>
      )}
      <Link href="/tai-khoan" className="btn-ghost btn-sm max-w-44" title={user.email}>
        <IconUser width={16} height={16} />
        <span className="truncate">{user.name}</span>
      </Link>
      <form action={logout}>
        <button className="btn-ghost btn-sm" title="Đăng xuất" aria-label="Đăng xuất">
          <IconLogout width={16} height={16} />
        </button>
      </form>
    </div>
  );
}
