import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { Badge, statusTone } from "@/components/badge";
import { ConfirmButton } from "@/components/confirm-button";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/empty-state";
import { deleteEventAction } from "@/lib/actions/admin";
import { dangerButtonClass, inputClass, successBannerClass } from "@/lib/ui";
import { formatDateTime, parsePage } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kelola Agenda" };

const PAGE_SIZE = 15;

export default async function AdminEventsPage({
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
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { location: { contains: q } },
          ],
        }
      : {}),
  };

  const total = await prisma.event.count({ where });
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const page = parsePage(params.page, totalPages);

  const events = await prisma.event.findMany({
    where,
    orderBy: { startAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { _count: { select: { rsvps: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Agenda
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Kelola kegiatan dan acara alumni yang tampil di halaman publik.
          </p>
        </div>
        <Link
          href="/admin/agenda/baru"
          className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + Tambah agenda
        </Link>
      </div>

      {params.saved === "1" && (
        <div className={successBannerClass}>Agenda berhasil disimpan.</div>
      )}
      {params.deleted === "1" && (
        <div className={successBannerClass}>Agenda berhasil dihapus.</div>
      )}

      <form
        method="get"
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_180px_auto]"
      >
        <div>
          <label htmlFor="q" className="sr-only">
            Cari agenda
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Cari judul atau lokasi"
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
              href="/admin/agenda"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      {events.length > 0 ? (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Kegiatan</th>
                    <th className="px-5 py-3 font-medium">Waktu</th>
                    <th className="px-5 py-3 font-medium">Peserta</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((event) => (
                    <tr key={event.id}>
                      <td className="px-5 py-4">
                        <p className="max-w-md font-medium text-slate-800">
                          {event.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {event.location}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDateTime(event.startAt)}
                        {event.endAt && (
                          <span className="block text-slate-400">
                            s.d. {formatDateTime(event.endAt)}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {event._count.rsvps}
                        </span>
                        {event.quota ? ` / ${event.quota}` : ""} peserta
                      </td>
                      <td className="px-5 py-4">
                        <Badge tone={statusTone(event.status)}>
                          {event.status === "PUBLISHED" ? "Terbit" : "Draf"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col items-end gap-2 text-xs">
                          <Link
                            href={`/admin/agenda/${event.id}`}
                            className="font-semibold text-brand-700 hover:underline"
                          >
                            Edit
                          </Link>
                          {event.status === "PUBLISHED" && (
                            <Link
                              href={`/agenda/${event.slug}`}
                              className="font-medium text-slate-600 hover:text-slate-900"
                            >
                              Lihat
                            </Link>
                          )}
                          <form action={deleteEventAction}>
                            <input type="hidden" name="id" value={event.id} />
                            <ConfirmButton
                              message={`Hapus agenda “${event.title}”?`}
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
            basePath="/admin/agenda"
            page={page}
            totalPages={totalPages}
            params={{ q, status }}
          />
        </>
      ) : (
        <EmptyState
          title="Belum ada agenda"
          description={
            q || status
              ? "Tidak ada agenda yang cocok dengan filter."
              : "Tambahkan kegiatan pertama untuk komunitas alumni."
          }
          actionLabel="Tambah agenda"
          actionHref="/admin/agenda/baru"
        />
      )}
    </div>
  );
}