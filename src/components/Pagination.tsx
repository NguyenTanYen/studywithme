import Link from "next/link";

export function Pagination({ page, totalPages, makeHref }: { page: number; totalPages: number; makeHref: (p: number) => string }) {
  if (totalPages <= 1) return null;
  const pages: (number | "…")[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-1.5" aria-label="Phân trang">
      {page > 1 && <Link className="btn-outline btn-sm" href={makeHref(page - 1)}>‹ Trước</Link>}
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-2 text-muted">…</span>
        ) : (
          <Link
            key={p}
            href={makeHref(p)}
            aria-current={p === page ? "page" : undefined}
            className={p === page ? "btn-primary btn-sm" : "btn-outline btn-sm"}
          >
            {p}
          </Link>
        ),
      )}
      {page < totalPages && <Link className="btn-outline btn-sm" href={makeHref(page + 1)}>Sau ›</Link>}
    </nav>
  );
}
