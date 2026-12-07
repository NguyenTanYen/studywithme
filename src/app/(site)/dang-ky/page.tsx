import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { RegisterForm } from "@/components/AuthForms";
import { safeNextPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Đăng ký" };

export default function RegisterPage({ searchParams }: PageProps<"/dang-ky">) {
  return (
    <AuthShell title="Tạo tài khoản" subtitle="Miễn phí – đăng ký xong là xem được toàn bộ tài liệu.">
      <Suspense fallback={<div className="skeleton h-64" />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function Form({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? safeNextPath(sp.next, "") : "";
  return <RegisterForm next={next || undefined} />;
}
