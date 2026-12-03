import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/badge";
import { ConfirmButton } from "@/components/confirm-button";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/empty-state";
import {
  deleteAlumniAction,
  setAlumniVerificationAction,
  toggleAlumniVisibilityAction,
} from "@/lib/actions/admin";
import { dangerButtonClass, inputClass, successBannerClass } from "@/lib/ui";
import { formatDate, parsePage } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Data Alumni" };

const PAGE_SIZE = 15;

export default async function AdminAlumniPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    vis?: string;
    ver?: string;
    page?: string;
    deleted?: string;
  }>;
}) {
  await requireStaff();

  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const vis = params.vis === "public" || params.vis === "private" ? params.vis : "";
  const ver =
    params.ver === "verified" || params.ver === "pending" ? params.ver : "";

  const where = {
    ...(vis === "public" ? { isPublic: true } : {}),
    ...(vis === "private" ? { isPublic: false } : {}),
    ...(ver === "verified" ? { verified: true } : {}),
    ...(ver === "pending" ? { verified: false } : {}),
    ...(q
      ? {
          OR: [
            { user: { name: { contains: q } } },
            { user: { email: { contains: q } } },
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

  const profiles = await prisma.alumniProfile.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      user: { select: { id: true, name: true, email: true, role: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Data alumni
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Kelola profil, visibilitas direktori, dan akun alumni.
          </p>
        </div>
        <p className="text-sm text-slate-500">
          Total <span className="font-semibold text-slate-900">{total}</span> alumni
        </p>
      </div>

      {params.deleted === "1" && (
        <div className={successBannerClass}>Akun alumni berhasil dihapus.</div>
      )}

      <form
        method="get"
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_170px_170px_auto]"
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
            placeholder="Cari nama, email, NIM, jurusan, atau pekerjaan"
            className={`${inputClass} mt-0`}
          />
        </div>

        <div>
          <label htmlFor="vis" className="sr-only">
            Visibilitas
          </label>
          <select
            id="vis"
            name="vis"
            defaultValue={vis}
            className={`${inputClass} mt-0`}
          >
            <option value="">Semua visibilitas</option>
            <option value="public">Publik</option>
            <option value="private">Disembunyikan</option>
          </select>
        </div>

        <div>
          <label htmlFor="ver" className="sr-only">
            Status verifikasi
          </label>
          <select
            id="ver"
            name="ver"
            defaultValue={ver}
            className={`${inputClass} mt-0`}
          >
            <option value="">Semua verifikasi</option>
            <option value="verified">Terverifikasi</option>
            <option value="pending">Menunggu verifikasi</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Cari
          </button>
          {(q || vis || ver) && (
            <Link
              href="/admin/alumni"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      {profiles.length > 0 ? (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Alumni</th>
                    <th className="px-5 py-3 font-medium">Angkatan / Jurusan</th>
                    <th className="px-5 py-3 font-medium">Karier</th>
                    <th className="px-5 py-3 font-medium">Visibilitas</th>
                    <th className="px-5 py-3 font-medium">Verifikasi</th>
                    <th className="px-5 py-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {profiles.map((profile) => (
                    <tr key={profile.id} className="align-top">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={profile.user.name}
                            photoUrl={profile.photoUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-slate-800">
                              {profile.user.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {profile.user.email}
                            </p>
                            {profile.nim && (
                              <p className="text-xs text-slate-400">
                                NIM {profile.nim}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p className="font-medium text-slate-700">
                          {profile.angkatan}
                        </p>
                        <p>{profile.jurusan}</p>
                        {profile.fakultas && (
                          <p className="text-slate-400">{profile.fakultas}</p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p>{profile.pekerjaan ?? "—"}</p>
                        <p className="text-slate-400">
                          {profile.perusahaan ?? ""}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <Badge tone={profile.isPublic ? "emerald" : "slate"}>
                          {profile.isPublic ? "Publik" : "Disembunyikan"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Badge tone={profile.verified ? "emerald" : "amber"}>
                          {profile.verified ? "Terverifikasi" : "Menunggu"}
                        </Badge>
                        {profile.verifiedAt && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            {formatDate(profile.verifiedAt)}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col items-end gap-2">
                          <Link
                            href={`/alumni/${profile.id}`}
                            className="text-xs font-semibold text-brand-700 hover:underline"
                          >
                            Lihat profil
                          </Link>

                          <form action={setAlumniVerificationAction}>
                            <input type="hidden" name="profileId" value={profile.id} />
                            <input
                              type="hidden"
                              name="verified"
                              value={profile.verified ? "0" : "1"}
                            />
                            <button
                              type="submit"
                              className="text-xs font-semibold text-brand-700 hover:text-brand-800"
                            >
                              {profile.verified
                                ? "Batalkan verifikasi"
                                : "Verifikasi alumni"}
                            </button>
                          </form>

                          <form action={toggleAlumniVisibilityAction}>
                            <input type="hidden" name="profileId" value={profile.id} />
                            <button
                              type="submit"
                              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                            >
                              {profile.isPublic ? "Sembunyikan" : "Publikasikan"}
                            </button>
                          </form>

                          <form action={deleteAlumniAction}>
                            <input
                              type="hidden"
                              name="userId"
                              value={profile.user.id}
                            />
                            <ConfirmButton
                              message={`Hapus akun ${profile.user.name}? Tindakan ini tidak dapat dibatalkan.`}
                              className={dangerButtonClass}
                            >
                              Hapus akun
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
            basePath="/admin/alumni"
            page={page}
            totalPages={totalPages}
            params={{ q, vis, ver }}
          />
        </>
      ) : (
        <EmptyState
          title="Alumni tidak ditemukan"
          description="Coba ubah kata kunci atau filter visibilitas."
          actionLabel={(q || vis || ver) ? "Reset filter" : undefined}
          actionHref={(q || vis || ver) ? "/admin/alumni" : undefined}
        />
      )}
    </div>
  );
}