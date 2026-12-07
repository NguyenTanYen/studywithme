import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getDocument, getSubjects } from "@/lib/queries";
import { updateDocument } from "@/app/actions/admin";
import { DocumentForm } from "@/components/admin/DocumentForm";
import { PageHead } from "@/components/admin/PageHead";

export const metadata = { title: "Sửa tài liệu" };

export default function EditDocPage({ params }: PageProps<"/admin/tai-lieu/[id]">) {
  return (
    <>
      <PageHead title="Sửa tài liệu" />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Content params={params} />
      </Suspense>
    </>
  );
}

async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [doc, subjects] = await Promise.all([getDocument(id, true), getSubjects()]);
  if (!doc) notFound();
  return (
    <DocumentForm
      action={updateDocument.bind(null, doc.id)}
      subjects={subjects}
      maxMb={Number(process.env.MAX_UPLOAD_MB || 50)}
      initial={{
        title: doc.title, description: doc.description, grade: doc.grade, subjectId: doc.subjectId,
        type: doc.type, isPublished: doc.isPublished, fileName: doc.fileName, fileSize: doc.fileSize,
      }}
    />
  );
}
