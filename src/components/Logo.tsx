import Link from "next/link";
import { SITE_NAME } from "@/lib/constants";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-brand-700 to-brand-500 text-white shadow-md shadow-brand-600/30">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M2 8 12 3l10 5-10 5L2 8Z" /><path d="M6 10v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
        </svg>
      </span>
      <span className={`text-base font-extrabold leading-tight tracking-tight ${light ? "text-white" : "text-ink"}`}>
        {SITE_NAME}
      </span>
    </Link>
  );
}
