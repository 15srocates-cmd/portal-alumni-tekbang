import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { deleteAnnouncementAction } from "@/lib/actions/announcements";
import { ConfirmButton } from "@/components/confirm-button";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import {
  dangerButtonClass,
  inputClass,
  successBannerClass,
} from "@/lib/ui";
import { formatDate, parsePage } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kelola Lowongan" };

const PAGE_SIZE = 15;

export default async function AdminAnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    source?: string;
    page?: string;
    deleted?: string;
  }>;
}) {
  await requireStaff();

  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const source =
    params.source === "PENGURUS" || params.source === "ANGGOTA"
      ? params.source
      : "";

  const where = {
    ...(source ? { source } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { company: { contains: q } },
            { location: { contains: q } },
            { authorName: { contains: q } },
          ],
        }
      : {}),
  };

  const total = await prisma.announcement.count({ where });
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const page = parsePage(params.page, totalPages);

  const announcements = await prisma.announcement.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Kelola lowongan
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Pantau dan moderasi lowongan yang dipasang pengurus maupun anggota.
          </p>
        </div>
        <p className="text-sm text-slate-500">
          Total <span className="font-semibold text-slate-900">{total}</span>{" "}
          lowongan
        </p>
      </div>

      {params.deleted === "1" && (
        <div className={successBannerClass}>Lowongan berhasil dihapus.</div>
      )}

      <form
        method="get"
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_180px_auto]"
      >
        <div>
          <label htmlFor="q" className="sr-only">
            Cari lowongan
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Cari posisi, perusahaan, lokasi, atau penulis"
            className={`${inputClass} mt-0`}
          />
        </div>
        <div>
          <label htmlFor="source" className="sr-only">
            Sumber
          </label>
          <select
            id="source"
            name="source"
            defaultValue={source}
            className={`${inputClass} mt-0`}
          >
            <option value="">Semua sumber</option>
            <option value="PENGURUS">Pengurus</option>
            <option value="ANGGOTA">Anggota</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Cari
          </button>
          {(q || source) && (
            <Link
              href="/admin/lowongan"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      {announcements.length > 0 ? (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Lowongan</th>
                    <th className="px-5 py-3 font-medium">Sumber</th>
                    <th className="px-5 py-3 font-medium">Penulis</th>
                    <th className="px-5 py-3 font-medium">Tanggal</th>
                    <th className="px-5 py-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {announcements.map((announcement) => (
                    <tr key={announcement.id} className="align-top">
                      <td className="px-5 py-4">
                        <Link
                          href={`/lowongan/${announcement.slug}`}
                          className="font-semibold text-slate-800 hover:text-brand-700"
                        >
                          {announcement.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {announcement.company} · {announcement.location}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            announcement.source === "PENGURUS"
                              ? "bg-brand-100 text-brand-800"
                              : "bg-sky-100 text-sky-700"
                          }`}
                        >
                          {announcement.source === "PENGURUS"
                            ? "Pengurus"
                            : "Anggota"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {announcement.authorName}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDate(announcement.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-3">
                          <Link
                            href={`/lowongan/${announcement.slug}`}
                            className="text-xs font-semibold text-brand-700 hover:underline"
                          >
                            Lihat
                          </Link>
                          <form action={deleteAnnouncementAction}>
                            <input
                              type="hidden"
                              name="id"
                              value={announcement.id}
                            />
                            <input
                              type="hidden"
                              name="next"
                              value="/admin/lowongan"
                            />
                            <ConfirmButton
                              message={`Hapus lowongan "${announcement.title}"?`}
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
            basePath="/admin/lowongan"
            page={page}
            totalPages={totalPages}
            params={{ q, source }}
          />
        </>
      ) : (
        <EmptyState
          title="Lowongan tidak ditemukan"
          description="Coba ubah kata kunci atau filter sumber lowongan."
          actionLabel={q || source ? "Reset filter" : undefined}
          actionHref={q || source ? "/admin/lowongan" : undefined}
        />
      )}
    </div>
  );
}