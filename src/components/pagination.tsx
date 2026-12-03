import Link from "next/link";
import { cn } from "@/lib/utils";

type PaginationProps = {
  basePath: string;
  page: number;
  totalPages: number;
  params?: Record<string, string | undefined>;
};

function buildHref(
  basePath: string,
  page: number,
  params?: Record<string, string | undefined>,
) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params ?? {})) {
    if (value) search.set(key, value);
  }

  if (page > 1) search.set("page", String(page));

  const query = search.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function Pagination({
  basePath,
  page,
  totalPages,
  params,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  const visible = pages.filter(
    (item) =>
      item === 1 ||
      item === totalPages ||
      Math.abs(item - page) <= 1,
  );

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-1.5"
      aria-label="Navigasi halaman"
    >
      <Link
        href={buildHref(basePath, Math.max(page - 1, 1), params)}
        aria-disabled={page === 1}
        className={cn(
          "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50",
          page === 1 && "pointer-events-none opacity-40",
        )}
      >
        Sebelumnya
      </Link>

      {visible.map((item, index) => {
        const previous = visible[index - 1];
        const showEllipsis = previous !== undefined && item - previous > 1;

        return (
          <span key={item} className="flex items-center gap-1.5">
            {showEllipsis && <span className="px-1 text-slate-400">…</span>}
            <Link
              href={buildHref(basePath, item, params)}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                "rounded-lg border px-3.5 py-2 text-sm font-semibold",
                item === page
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
              )}
            >
              {item}
            </Link>
          </span>
        );
      })}

      <Link
        href={buildHref(basePath, Math.min(page + 1, totalPages), params)}
        aria-disabled={page === totalPages}
        className={cn(
          "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50",
          page === totalPages && "pointer-events-none opacity-40",
        )}
      >
        Berikutnya
      </Link>
    </nav>
  );
}