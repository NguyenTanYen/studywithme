"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register, changePassword, type FormState } from "@/app/actions/auth";

function Alert({ state }: { state: FormState }) {
  if (state?.error) return <div role="alert" className="alert-error">{state.error}</div>;
  if (state?.success) return <div role="status" className="alert-success">{state.success}</div>;
  return null;
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <Alert state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.fields?.email} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">Mật khẩu</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      <button disabled={pending} className="btn-primary w-full">{pending ? "Đang đăng nhập…" : "Đăng nhập"}</button>
      <p className="text-center text-sm text-muted">
        Chưa có tài khoản?{" "}
        <Link href={next ? `/dang-ky?next=${encodeURIComponent(next)}` : "/dang-ky"} className="font-semibold text-brand-700 hover:underline">Đăng ký miễn phí</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(register, undefined);
  return (
    <form action={action} className="space-y-4">
      <Alert state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label className="label" htmlFor="name">Họ và tên</label>
        <input id="name" name="name" autoComplete="name" required minLength={2} defaultValue={state?.fields?.name} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.fields?.email} className="input" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="password">Mật khẩu</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="confirm">Nhập lại mật khẩu</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} className="input" />
        </div>
      </div>
      <p className="text-xs text-muted">Mật khẩu tối thiểu 8 ký tự.</p>
      <button disabled={pending} className="btn-primary w-full">{pending ? "Đang tạo tài khoản…" : "Tạo tài khoản"}</button>
      <p className="text-center text-sm text-muted">
        Đã có tài khoản?{" "}
        <Link href={next ? `/dang-nhap?next=${encodeURIComponent(next)}` : "/dang-nhap"} className="font-semibold text-brand-700 hover:underline">Đăng nhập</Link>
      </p>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, undefined);
  return (
    <form action={action} className="space-y-4">
      <Alert state={state} />
      <div>
        <label className="label" htmlFor="current">Mật khẩu hiện tại</label>
        <input id="current" name="current" type="password" autoComplete="current-password" required className="input" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="password">Mật khẩu mới</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="confirm">Nhập lại</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} className="input" />
        </div>
      </div>
      <button disabled={pending} className="btn-primary">{pending ? "Đang lưu…" : "Đổi mật khẩu"}</button>
    </form>
  );
}
