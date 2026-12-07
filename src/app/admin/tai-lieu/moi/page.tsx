import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getSubjects } from "@/lib/queries";
import { createDocument } from "@/app/actions/admin";
import { DocumentForm } from "@/components/admin/DocumentForm";
import { PageHead } from "@/components/admin/PageHead";

export const metadata = { title: "Đăng tài liệu" };

export default function NewDocPage() {
  return (
    <>
      <PageHead title="Đăng tài liệu mới" desc="File được tải thẳng lên kho lưu trữ, sau đó lưu thông tin vào hệ thống." />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Content />
      </Suspense>
    </>
  );
}

async function Content() {
  await requireAdmin();
  const subjects = await getSubjects();
  return <DocumentForm action={createDocument} subjects={subjects} maxMb={Number(process.env.MAX_UPLOAD_MB || 50)} />;
}
