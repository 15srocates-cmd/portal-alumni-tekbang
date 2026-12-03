import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/dal";
import { AnnouncementCard } from "@/components/announcement-card";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { inputClass, primaryButtonClass } from "@/lib/ui";
import { parsePage } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengumuman & Lowongan",
  description:
    "Lowongan kerja, magang, dan proyek yang dibagikan oleh pengurus dan anggota Ikatan Alumni Tekbang.",
};

const PAGE_SIZE = 9;

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; source?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const source =
    params.source === "PENGURUS" || params.source === "ANGGOTA"
      ? params.source
      : "";

  const where = {
    status: "PUBLISHED",
    ...(source ? { source } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { company: { contains: q } },
            { location: { contains: q } },
            { type: { contains: q } },
            { authorName: { contains: q } },
          ],
        }
      : {}),
  };

  const [viewer, total] = await Promise.all([
    getCurrentUser(),
    prisma.announcement.count({ where }),
  ]);

  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const page = parsePage(params.page, totalPages);

  const announcements = await prisma.announcement.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      title: true,
      slug: true,
      company: true,
      location: true,
      type: true,
      salary: true,
      source: true,
      authorName: true,
      createdAt: true,
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            Jaringan karier
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Pengumuman &amp; Lowongan
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Lowongan dibagikan oleh pengurus dan anggota alumni. Kontak penulis
            hanya dapat dilihat setelah Anda masuk.
          </p>
        </div>
        <Link
          href={viewer ? "/lowongan/baru" : "/login?next=%2Flowongan%2Fbaru"}
          className={primaryButtonClass}
        >
          {viewer ? "+ Pasang lowongan" : "Masuk untuk memasang"}
        </Link>
      </div>

      <form
        method="get"
        className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_200px_auto]"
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
            Sumber lowongan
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
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Cari
          </button>
          {(q || source) && (
            <Link
              href="/lowongan"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      <p className="mt-5 text-sm text-slate-500">
        Menampilkan{" "}
        <span className="font-semibold text-slate-800">{announcements.length}</span>{" "}
        dari <span className="font-semibold text-slate-800">{total}</span>{" "}
        lowongan
      </p>

      {announcements.length > 0 ? (
        <>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {announcements.map((announcement) => (
              <AnnouncementCard
                key={announcement.slug}
                announcement={announcement}
              />
            ))}
          </div>
          <Pagination
            basePath="/lowongan"
            page={page}
            totalPages={totalPages}
            params={{ q, source }}
          />
        </>
      ) : (
        <div className="mt-6">
          <EmptyState
            title="Belum ada lowongan yang cocok"
            description="Coba ubah kata kunci atau filter sumber lowongan."
            actionLabel={q || source ? "Reset filter" : "Pasang lowongan"}
            actionHref={
              q || source
                ? "/lowongan"
                : viewer
                  ? "/lowongan/baru"
                  : "/login?next=%2Flowongan%2Fbaru"
            }
          />
        </div>
      )}
    </div>
  );
}