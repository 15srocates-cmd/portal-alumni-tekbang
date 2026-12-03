import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { NewsCard } from "@/components/news-card";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { inputClass } from "@/lib/ui";
import { parsePage } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berita & Informasi",
  description:
    "Kabar terbaru, pengumuman, dan informasi seputar komunitas alumni.",
};

const PAGE_SIZE = 9;

export default async function NewsListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";

  const where = {
    status: "PUBLISHED",
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { excerpt: { contains: q } },
            { content: { contains: q } },
          ],
        }
      : {}),
  };

  const total = await prisma.news.count({ where });
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const page = parsePage(params.page, totalPages);

  const news = await prisma.news.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      title: true,
      slug: true,
      excerpt: true,
      coverImage: true,
      publishedAt: true,
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            Berita
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Kabar &amp; informasi alumni
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Ikuti perkembangan komunitas, prestasi alumni, dan pengumuman
            terbaru dari almamater.
          </p>
        </div>

        <form method="get" className="flex w-full gap-2 sm:w-auto">
          <label htmlFor="q" className="sr-only">
            Cari berita
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Cari berita…"
            className={`${inputClass} mt-0 sm:w-64`}
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Cari
          </button>
        </form>
      </div>

      {q && (
        <p className="mt-6 text-sm text-slate-600">
          Hasil untuk <span className="font-semibold text-slate-900">“{q}”</span>{" "}
          — {total} berita.{" "}
          <Link href="/berita" className="font-medium text-brand-700 hover:underline">
            Hapus pencarian
          </Link>
        </p>
      )}

      <div className="mt-8">
        {news.length > 0 ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {news.map((item) => (
                <NewsCard key={item.slug} news={item} />
              ))}
            </div>
            <div className="mt-10">
              <Pagination
                basePath="/berita"
                page={page}
                totalPages={totalPages}
                params={{ q }}
              />
            </div>
          </>
        ) : (
          <EmptyState
            title={q ? "Berita tidak ditemukan" : "Belum ada berita"}
            description={
              q
                ? "Coba gunakan kata kunci lain."
                : "Berita yang dipublikasikan akan tampil di sini."
            }
            actionLabel={q ? "Lihat semua berita" : undefined}
            actionHref={q ? "/berita" : undefined}
          />
        )}
      </div>
    </div>
  );
}