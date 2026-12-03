import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { NewsForm } from "@/components/news-form";
import { formatDateInput } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit Berita" };

export default async function EditNewsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaff();

  const { id } = await params;

  const news = await prisma.news.findUnique({ where: { id } });
  if (!news) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href="/admin/berita"
            className="text-sm font-medium text-slate-600 hover:text-brand-700"
          >
            ← Kembali ke daftar berita
          </Link>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Edit berita
          </h2>
          <p className="mt-1 text-xs text-slate-500">Slug: /berita/{news.slug}</p>
        </div>
        {news.status === "PUBLISHED" && (
          <Link
            href={`/berita/${news.slug}`}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Lihat halaman publik
          </Link>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <NewsForm
          defaults={{
            id: news.id,
            title: news.title,
            excerpt: news.excerpt,
            content: news.content,
            status: news.status,
            coverImage: news.coverImage,
            publishedAt: news.publishedAt ? formatDateInput(news.publishedAt) : "",
          }}
        />
      </div>
    </div>
  );
}