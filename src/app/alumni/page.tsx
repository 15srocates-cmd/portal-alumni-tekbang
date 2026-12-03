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
    "Cari dan temukan alumni berdasarkan nama, angkatan, jurusan, atau tempat kerja.",
};

const PAGE_SIZE = 12;

type SearchParams = {
  q?: string;
  angkatan?: string;
  jurusan?: string;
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
  const jurusan = params.jurusan?.trim() ?? "";

  const where = {
    isPublic: true,
    ...(angkatanParam && Number.isFinite(Number(angkatanParam))
      ? { angkatan: Number(angkatanParam) }
      : {}),
    ...(jurusan ? { jurusan: { contains: jurusan } } : {}),
    ...(q
      ? {
          OR: [
            { user: { name: { contains: q } } },
            { nim: { contains: q } },
            { jurusan: { contains: q } },
            { pekerjaan: { contains: q } },
            { perusahaan: { contains: q } },
          ],
        }
      : {}),
  };

  const total = await prisma.alumniProfile.count({ where });
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const page = parsePage(params.page, totalPages);

  const [programs, years, profiles] = await Promise.all([
    prisma.alumniProfile.findMany({
      where: { isPublic: true },
      distinct: ["jurusan"],
      select: { jurusan: true },
      orderBy: { jurusan: "asc" },
    }),
    prisma.alumniProfile.findMany({
      where: { isPublic: true },
      distinct: ["angkatan"],
      select: { angkatan: true },
      orderBy: { angkatan: "desc" },
    }),
    prisma.alumniProfile.findMany({
      where,
      orderBy: { updatedAt: "desc" },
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
    }),
  ]);
  const hasFilters = Boolean(q || angkatanParam || jurusan);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
          Direktori
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Direktori alumni
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Temukan alumni berdasarkan nama, angkatan, program studi, atau
          tempat kerja. Data kontak hanya tersedia untuk alumni yang sudah
          masuk.
        </p>
      </div>

      <form
        method="get"
        className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.2fr_auto]"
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
            placeholder="Cari nama, NIM, jurusan, atau perusahaan"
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
          <label htmlFor="jurusan" className="sr-only">
            Jurusan
          </label>
          <select
            id="jurusan"
            name="jurusan"
            defaultValue={jurusan}
            className={`${inputClass} mt-0`}
          >
            <option value="">Semua program studi</option>
            {programs.map((program) => (
              <option key={program.jurusan} value={program.jurusan}>
                {program.jurusan}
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
          Menampilkan <span className="font-semibold text-slate-900">{total}</span>{" "}
          alumni
        </p>
        {hasFilters && (
          <p className="text-xs text-slate-500">
            Filter aktif: {[q && `“${q}”`, angkatanParam && `angkatan ${angkatanParam}`, jurusan]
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
                params={{ q, angkatan: angkatanParam, jurusan }}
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