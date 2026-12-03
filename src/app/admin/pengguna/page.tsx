import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/badge";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/empty-state";
import { updateUserRoleAction } from "@/lib/actions/admin";
import {
  errorBannerClass,
  inputClass,
  successBannerClass,
} from "@/lib/ui";
import { formatDate, parsePage, ROLE_LABELS } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pengguna & Peran" };

const PAGE_SIZE = 20;

const ROLE_TONES: Record<string, "violet" | "sky" | "slate"> = {
  ADMIN: "violet",
  PENGURUS: "sky",
  ALUMNI: "slate",
};

const ERROR_MESSAGES: Record<string, string> = {
  self: "Anda tidak dapat mengubah peran akun sendiri.",
  "last-admin": "Tidak dapat menurunkan administrator terakhir.",
  missing: "Pengguna tidak ditemukan.",
  invalid: "Permintaan tidak valid.",
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    role?: string;
    page?: string;
    saved?: string;
    error?: string;
  }>;
}) {
  const admin = await requireAdmin();

  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const role =
    params.role === "ADMIN" || params.role === "PENGURUS" || params.role === "ALUMNI"
      ? params.role
      : "";

  const where = {
    ...(role ? { role } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { email: { contains: q } },
          ],
        }
      : {}),
  };

  const total = await prisma.user.count({ where });
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const page = parsePage(params.page, totalPages);

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      profile: {
        select: { angkatan: true, jurusan: true, isPublic: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Pengguna &amp; peran
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Atur hak akses akun. Administrator memiliki akses penuh, termasuk
          pengelolaan peran pengguna.
        </p>
      </div>

      {params.saved === "1" && (
        <div className={successBannerClass}>Peran pengguna berhasil diperbarui.</div>
      )}
      {params.error && ERROR_MESSAGES[params.error] && (
        <div className={errorBannerClass}>{ERROR_MESSAGES[params.error]}</div>
      )}

      <form
        method="get"
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_180px_auto]"
      >
        <div>
          <label htmlFor="q" className="sr-only">
            Cari pengguna
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Cari nama atau email"
            className={`${inputClass} mt-0`}
          />
        </div>

        <div>
          <label htmlFor="role" className="sr-only">
            Peran
          </label>
          <select
            id="role"
            name="role"
            defaultValue={role}
            className={`${inputClass} mt-0`}
          >
            <option value="">Semua peran</option>
            <option value="ADMIN">Administrator</option>
            <option value="PENGURUS">Pengurus</option>
            <option value="ALUMNI">Alumni</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Cari
          </button>
          {(q || role) && (
            <Link
              href="/admin/pengguna"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      {users.length > 0 ? (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Pengguna</th>
                    <th className="px-5 py-3 font-medium">Profil alumni</th>
                    <th className="px-5 py-3 font-medium">Terdaftar</th>
                    <th className="px-5 py-3 font-medium">Peran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} size="sm" />
                          <div className="min-w-0">
                            <p className="font-medium text-slate-800">
                              {user.name}
                              {user.id === admin.id && (
                                <span className="ml-2 text-xs font-normal text-slate-400">
                                  (Anda)
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {user.profile ? (
                          <>
                            <p>{user.profile.jurusan}</p>
                            <p className="text-slate-400">
                              Angkatan {user.profile.angkatan} ·{" "}
                              {user.profile.isPublic ? "Publik" : "Privat"}
                            </p>
                          </>
                        ) : (
                          <span className="text-slate-400">Tidak ada profil</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        {user.id === admin.id ? (
                          <Badge tone={ROLE_TONES[user.role] ?? "slate"}>
                            {ROLE_LABELS[user.role] ?? user.role}
                          </Badge>
                        ) : (
                          <form
                            action={updateUserRoleAction}
                            className="flex items-center gap-2"
                          >
                            <input type="hidden" name="userId" value={user.id} />
                            <select
                              name="role"
                              defaultValue={user.role}
                              aria-label={`Peran untuk ${user.name}`}
                              className={`${inputClass} mt-0 w-36 py-1.5 text-xs`}
                            >
                              <option value="ALUMNI">Alumni</option>
                              <option value="PENGURUS">Pengurus</option>
                              <option value="ADMIN">Administrator</option>
                            </select>
                            <button
                              type="submit"
                              className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Simpan
                            </button>
                          </form>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            basePath="/admin/pengguna"
            page={page}
            totalPages={totalPages}
            params={{ q, role }}
          />
        </>
      ) : (
        <EmptyState
          title="Pengguna tidak ditemukan"
          description="Coba ubah kata kunci atau filter peran."
          actionLabel={q || role ? "Reset filter" : undefined}
          actionHref={q || role ? "/admin/pengguna" : undefined}
        />
      )}
    </div>
  );
}