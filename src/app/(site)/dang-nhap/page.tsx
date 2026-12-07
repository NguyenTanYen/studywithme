import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/AuthForms";
import { safeNextPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage({ searchParams }: PageProps<"/dang-nhap">) {
  return (
    <AuthShell title="Đăng nhập" subtitle="Truy cập kho tài liệu, slide và đề thi miễn phí.">
      <Suspense fallback={<div className="skeleton h-64" />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function Form({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? safeNextPath(sp.next, "") : "";
  return <LoginForm next={next || undefined} />;
}
