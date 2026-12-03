/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isStaff } from "@/lib/dal";
import { Badge, statusTone } from "@/components/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const news = await prisma.news.findUnique({
    where: { slug },
    select: { title: true, excerpt: true, status: true },
  });

  if (!news || news.status !== "PUBLISHED") {
    return { title: "Berita" };
  }

  return { title: news.title, description: news.excerpt };
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params;

  const [news, viewer] = await Promise.all([
    prisma.news.findUnique({
      where: { slug },
      include: {
        author: { select: { name: true } },
      },
    }),
    getCurrentUser(),
  ]);

  if (!news) notFound();

  const staff = viewer ? isStaff(viewer.role) : false;
  if (news.status !== "PUBLISHED" && !staff) notFound();

  const related = await prisma.news.findMany({
    where: { status: "PUBLISHED", NOT: { id: news.id } },
    orderBy: { publishedAt: "desc" },
    take: 2,
    select: { title: true, slug: true, excerpt: true, publishedAt: true },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/berita"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
            <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Semua berita
        </Link>

        {staff && (
          <Link
            href={`/admin/berita/${news.id}`}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Edit berita
          </Link>
        )}
      </div>

      {news.status !== "PUBLISHED" && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Berita ini masih berstatus draf dan hanya dapat dilihat oleh pengurus.
        </div>
      )}

      <article className="mt-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Badge tone={statusTone(news.status)}>
            {news.status === "PUBLISHED" ? "Terbit" : "Draf"}
          </Badge>
          <span>
            {news.publishedAt
              ? formatDate(news.publishedAt)
              : `Diperbarui ${formatDate(news.updatedAt)}`}
          </span>
          {news.author && <span>· oleh {news.author.name}</span>}
        </div>

        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
          {news.title}
        </h1>

        <p className="mt-4 text-base leading-relaxed text-slate-600">
          {news.excerpt}
        </p>

        {news.coverImage && (
          <img
            src={news.coverImage}
            alt={news.title}
            className="mt-7 aspect-[16/9] w-full rounded-2xl object-cover shadow-sm"
          />
        )}

        <div className="article-content mt-8 text-[15px] text-slate-700">
          {news.content}
        </div>
      </article>

      {related.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-8">
          <h2 className="text-lg font-semibold text-slate-900">Berita lainnya</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/berita/${item.slug}`}
                className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300"
              >
                <p className="text-xs text-slate-500">
                  {item.publishedAt ? formatDate(item.publishedAt) : ""}
                </p>
                <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-brand-700">
                  {item.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {item.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}