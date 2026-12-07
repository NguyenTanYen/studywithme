"use client";

import { useFormStatus } from "react-dom";

/** Nút submit có hộp xác nhận – dùng cho thao tác xoá/khoá */
export function ConfirmButton({ message, className, children }: { message: string; className?: string; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending ? "Đang xử lý…" : children}
    </button>
  );
}

export function SubmitButton({ className = "btn-primary", children, pendingText = "Đang xử lý…" }: { className?: string; children: React.ReactNode; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingText : children}
    </button>
  );
}
