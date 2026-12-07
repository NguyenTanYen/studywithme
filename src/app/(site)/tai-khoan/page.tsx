import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { ChangePasswordForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Tài khoản của tôi" };

export default function AccountPage() {
  return (
    <div className="container-x max-w-3xl py-12">
      <h1 className="text-2xl font-extrabold tracking-tight">Tài khoản của tôi</h1>
      <Suspense fallback={<div className="skeleton mt-6 h-40" />}>
        <Profile />
      </Suspense>
      <div className="card mt-6 p-6">
        <h2 className="mb-4 font-bold">Đổi mật khẩu</h2>
        <ChangePasswordForm />
      </div>
    </div>
  );
}

async function Profile() {
  const u = await requireUser("/tai-khoan");
  return (
    <div className="card mt-6 grid gap-4 p-6 sm:grid-cols-3">
      <div><div className="text-xs text-muted">Họ tên</div><div className="font-semibold">{u.name}</div></div>
      <div><div className="text-xs text-muted">Email</div><div className="font-semibold break-all">{u.email}</div></div>
      <div><div className="text-xs text-muted">Vai trò</div><div className="font-semibold">{u.role === "admin" ? "Quản trị viên" : "Thành viên"}</div></div>
    </div>
  );
}
