import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <div className="text-6xl font-extrabold text-brand-600">404</div>
      <p className="mt-3 font-semibold">Không tìm thấy trang hoặc tài liệu</p>
      <Link href="/tai-lieu" className="btn-primary mt-6">Về thư viện</Link>
    </div>
  );
}
