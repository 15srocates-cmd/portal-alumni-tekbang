import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { Badge, statusTone } from "@/components/badge";
import { ConfirmButton } from "@/components/confirm-button";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/empty-state";
import { deleteNewsAction } from "@/lib/actions/admin";
import { dangerButtonClass, inputClass, successBannerClass } from "@/lib/ui";
import { formatDateTime, parsePage } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kelola Berita" };

const PAGE_SIZE = 15;

export default async function AdminNewsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    page?: string;
    saved?: string;
    deleted?: string;
  }>;
}) {
  await requireStaff();

  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status =
    params.status === "PUBLISHED" || params.status === "DRAFT"
      ? params.status
      : "";

  const where = {
    ...(status ? { status } : {}),
    ...(q ? { title: { contains: q } } : {}),
  };

  const total = await prisma.news.count({ where });
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const page = parsePage(params.page, totalPages);

  const news = await prisma.news.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { author: { select: { name: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Berita
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Tulis, sunting, dan terbitkan berita untuk halaman publik.
          </p>
        </div>
        <Link
          href="/admin/berita/baru"
          className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + Tulis berita
        </Link>
      </div>

      {params.saved === "1" && (
        <div className={successBannerClass}>Berita berhasil disimpan.</div>
      )}
      {params.deleted === "1" && (
        <div className={successBannerClass}>Berita berhasil dihapus.</div>
      )}

      <form
        method="get"
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_180px_auto]"
      >
        <div>
          <label htmlFor="q" className="sr-only">
            Cari berita
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Cari judul berita"
            className={`${inputClass} mt-0`}
          />
        </div>

        <div>
          <label htmlFor="status" className="sr-only">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={status}
            className={`${inputClass} mt-0`}
          >
            <option value="">Semua status</option>
            <option value="PUBLISHED">Terbit</option>
            <option value="DRAFT">Draf</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Cari
          </button>
          {(q || status) && (
            <Link
              href="/admin/berita"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      {news.length > 0 ? (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Berita</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Publikasi</th>
                    <th className="px-5 py-3 font-medium">Penulis</th>
                    <th className="px-5 py-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {news.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-4">
                        <p className="max-w-md font-medium text-slate-800">
                          {item.title}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                          {item.excerpt}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <Badge tone={statusTone(item.status)}>
                          {item.status === "PUBLISHED" ? "Terbit" : "Draf"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {item.publishedAt
                          ? formatDateTime(item.publishedAt)
                          : "Belum terbit"}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {item.author?.name ?? "—"}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col items-end gap-2 text-xs">
                          <Link
                            href={`/admin/berita/${item.id}`}
                            className="font-semibold text-brand-700 hover:underline"
                          >
                            Edit
                          </Link>
                          {item.status === "PUBLISHED" && (
                            <Link
                              href={`/berita/${item.slug}`}
                              className="font-medium text-slate-600 hover:text-slate-900"
                            >
                              Lihat
                            </Link>
                          )}
                          <form action={deleteNewsAction}>
                            <input type="hidden" name="id" value={item.id} />
                            <ConfirmButton
                              message={`Hapus berita “${item.title}”?`}
                              className={dangerButtonClass}
                            >
                              Hapus
                            </ConfirmButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            basePath="/admin/berita"
            page={page}
            totalPages={totalPages}
            params={{ q, status }}
          />
        </>
      ) : (
        <EmptyState
          title="Belum ada berita"
          description={
            q || status
              ? "Tidak ada berita yang cocok dengan filter."
              : "Mulai dengan menulis berita pertama."
          }
          actionLabel="Tulis berita"
          actionHref="/admin/berita/baru"
        />
      )}
    </div>
  );
}