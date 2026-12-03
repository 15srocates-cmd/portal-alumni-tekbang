import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { AlumniGrid } from "@/components/alumni-card";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { inputClass, secondaryButtonClass } from "@/lib/ui";
import { parsePage } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Direktori Alumni",
  description:
    "Dasbor dan direktori alumni Pendidikan Teknik Bangunan UPI berdasarkan nama, angkatan, bidang kerja, atau domisili.",
};

const PAGE_SIZE = 12;

type SearchParams = {
  q?: string;
  angkatan?: string;
  bidang?: string;
  page?: string;
};

export default async function AlumniDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const angkatanParam = params.angkatan?.trim() ?? "";
  const bidang = params.bidang?.trim() ?? "";

  const where = {
    isPublic: true,
    ...(angkatanParam && Number.isFinite(Number(angkatanParam))
      ? { angkatan: Number(angkatanParam) }
      : {}),
    ...(bidang ? { bidangKerja: { contains: bidang } } : {}),
    ...(q
      ? {
          OR: [
            { user: { name: { contains: q } } },
            { nim: { contains: q } },
            { pekerjaan: { contains: q } },
            { perusahaan: { contains: q } },
            { bidangKerja: { contains: q } },
            { alamat: { contains: q } },
            { penguasaanSoftware: { contains: q } },
          ],
        }
      : {}),
  };

  const [
    total,
    totalAll,
    claimedCount,
    skaCount,
    years,
    bidangGroups,
    pendidikanGroups,
  ] = await Promise.all([
    prisma.alumniProfile.count({ where }),
    prisma.alumniProfile.count({ where: { isPublic: true } }),
    prisma.alumniProfile.count({ where: { isPublic: true, claimed: true } }),
    prisma.alumniProfile.count({
      where: { isPublic: true, ska: { not: null } },
    }),
    prisma.alumniProfile.findMany({
      where: { isPublic: true },
      distinct: ["angkatan"],
      select: { angkatan: true },
      orderBy: { angkatan: "desc" },
    }),
    prisma.alumniProfile.groupBy({
      by: ["bidangKerja"],
      where: { isPublic: true, bidangKerja: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { bidangKerja: "desc" } },
      take: 15,
    }),
    prisma.alumniProfile.groupBy({
      by: ["pendidikanTerakhir"],
      where: { isPublic: true, pendidikanTerakhir: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { pendidikanTerakhir: "desc" } },
      take: 5,
    }),
  ]);

  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const page = parsePage(params.page, totalPages);

  const profiles = await prisma.alumniProfile.findMany({
    where,
    orderBy: [{ claimed: "desc" }, { updatedAt: "desc" }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      id: true,
      angkatan: true,
      jurusan: true,
      pekerjaan: true,
      perusahaan: true,
      photoUrl: true,
      verified: true,
      user: { select: { name: true } },
    },
  });

  const bidangList = bidangGroups
    .map((g) => ({ label: g.bidangKerja ?? "", count: g._count._all }))
    .filter((g) => g.label.length > 0);
  const topBidang = bidangList.slice(0, 6);
  const maxBidang = topBidang[0]?.count || 1;

  const topPendidikan = pendidikanGroups
    .map((g) => ({ label: g.pendidikanTerakhir ?? "", count: g._count._all }))
    .filter((g) => g.label.length > 0);
  const maxPendidikan = topPendidikan[0]?.count || 1;

  const hasFilters = Boolean(q || angkatanParam || bidang);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
          Direktori &amp; Statistik
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Direktori alumni
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Temukan alumni berdasarkan nama, NIM, angkatan, bidang kerja, domisili,
          atau keahlian software. Data kontak tersedia untuk alumni yang sudah
          masuk.
        </p>
      </div>

      {/* Mini Dashboard KPI */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Alumni Terdata
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {totalAll.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Pendidikan Teknik Bangunan UPI
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Jumlah Angkatan
          </p>
          <p className="mt-2 text-3xl font-extrabold text-brand-700">
            {years.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {years.length > 0
              ? `Angkatan ${years[years.length - 1].angkatan} – ${years[0].angkatan}`
              : "Lintas angkatan"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Pemilik SKA / Sertifikasi
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">
            {skaCount.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tercatat memiliki SKA / sertifikat
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Akun Aktif / Terklaim
          </p>
          <p className="mt-2 text-3xl font-extrabold text-sky-700">
            {claimedCount.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            <Link href="/register" className="font-semibold text-brand-700 hover:underline">
              Klaim profil Anda →
            </Link>
          </p>
        </div>
      </div>

      {/* Sebaran Bidang Kerja & Pendidikan */}
      {(topBidang.length > 0 || topPendidikan.length > 0) && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Top Bidang Kerja
              </h2>
              <span className="text-xs text-slate-400">Klik untuk filter</span>
            </div>
            <div className="mt-4 space-y-2.5">
              {topBidang.map((item) => {
                const pct = Math.max(Math.round((item.count / maxBidang) * 100), 6);
                return (
                  <Link
                    key={item.label}
                    href={`/alumni?bidang=${encodeURIComponent(item.label)}`}
                    className="block group"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 group-hover:text-brand-700">
                        {item.label}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {item.count.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-600 transition-all group-hover:bg-brand-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">
              Sebaran Pendidikan Terakhir
            </h2>
            <div className="mt-4 space-y-2.5">
              {topPendidikan.map((item) => {
                const pct = Math.max(
                  Math.round((item.count / maxPendidikan) * 100),
                  6
                );
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        {item.label}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {item.count.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-slate-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Form Pencarian & Filter */}
      <form
        method="get"
        className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.2fr_auto]"
      >
        <div>
          <label htmlFor="q" className="sr-only">
            Cari alumni
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Cari nama, NIM, domisili, pekerjaan, atau software"
            className={`${inputClass} mt-0`}
          />
        </div>

        <div>
          <label htmlFor="angkatan" className="sr-only">
            Angkatan
          </label>
          <select
            id="angkatan"
            name="angkatan"
            defaultValue={angkatanParam}
            className={`${inputClass} mt-0`}
          >
            <option value="">Semua angkatan</option>
            {years.map((year) => (
              <option key={year.angkatan} value={year.angkatan}>
                Angkatan {year.angkatan}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bidang" className="sr-only">
            Bidang Kerja
          </label>
          <select
            id="bidang"
            name="bidang"
            defaultValue={bidang}
            className={`${inputClass} mt-0`}
          >
            <option value="">Semua bidang kerja</option>
            {bidangList.map((item) => (
              <option key={item.label} value={item.label}>
                {item.label} ({item.count})
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Cari
          </button>
          {hasFilters && (
            <Link href="/alumni" className={secondaryButtonClass}>
              Reset
            </Link>
          )}
        </div>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Menampilkan{" "}
          <span className="font-semibold text-slate-900">
            {total.toLocaleString("id-ID")}
          </span>{" "}
          alumni
        </p>
        {hasFilters && (
          <p className="text-xs text-slate-500">
            Filter aktif:{" "}
            {[
              q && `“${q}”`,
              angkatanParam && `angkatan ${angkatanParam}`,
              bidang && `bidang ${bidang}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
      </div>

      <div className="mt-5">
        {profiles.length > 0 ? (
          <>
            <AlumniGrid profiles={profiles} />
            <div className="mt-10">
              <Pagination
                basePath="/alumni"
                page={page}
                totalPages={totalPages}
                params={{ q, angkatan: angkatanParam, bidang }}
              />
            </div>
          </>
        ) : (
          <EmptyState
            title="Alumni tidak ditemukan"
            description={
              hasFilters
                ? "Coba ubah kata kunci atau hapus filter yang aktif."
                : "Belum ada alumni yang mempublikasikan profil."
            }
            actionLabel={hasFilters ? "Reset pencarian" : "Daftar sebagai alumni"}
            actionHref={hasFilters ? "/alumni" : "/register"}
          />
        )}
      </div>
    </div>
  );
}
