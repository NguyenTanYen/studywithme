import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getSubjectsWithCount } from "@/lib/queries";
import { PageHead } from "@/components/admin/PageHead";
import { SubjectManager } from "@/components/admin/SubjectManager";

export const metadata = { title: "Môn học" };

export default function SubjectsPage() {
  return (
    <>
      <PageHead title="Môn học" desc="Môn đang có tài liệu sẽ không xoá được (bảo toàn dữ liệu)." />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Content />
      </Suspense>
    </>
  );
}

async function Content() {
  await requireAdmin();
  const rows = await getSubjectsWithCount();
  return <SubjectManager rows={rows} />;
}
