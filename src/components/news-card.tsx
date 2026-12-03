/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { formatDate } from "@/lib/utils";

type NewsCardProps = {
  news: {
    title: string;
    slug: string;
    excerpt: string;
    coverImage: string | null;
    publishedAt: Date | string | null;
  };
};

export function NewsCard({ news }: NewsCardProps) {
  return (
    <Link
      href={`/berita/${news.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-teal-900">
        {news.coverImage ? (
          <img
            src={news.coverImage}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="h-12 w-12 text-brand-100/70" aria-hidden="true">
              <path d="M4 5h16v14H4z" strokeLinejoin="round" />
              <path d="M7 9h10M7 12h7M7 15h10" strokeLinecap="round" />
            </svg>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {news.publishedAt ? formatDate(news.publishedAt) : "Berita"}
        </p>
        <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-snug text-slate-900 group-hover:text-brand-700">
          {news.title}
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
          {news.excerpt}
        </p>
        <span className="mt-4 text-xs font-semibold text-brand-700">
          Baca selengkapnya →
        </span>
      </div>
    </Link>
  );
}