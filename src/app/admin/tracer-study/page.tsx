import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/badge";
import { EmptyState } from "@/components/empty-state";
import { formatDate } from "@/lib/utils";
import { cardClass } from "@/lib/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Laporan Tracer Study" };

const EMPLOYMENT_TONES: Record<
  string,
  "emerald" | "sky" | "violet" | "amber" | "slate"
> = {
  Bekerja: "emerald",
  Wiraswasta: "sky",
  "Melanjutkan Studi": "violet",
  "Mencari Kerja": "amber",
  "Belum Bekerja": "slate",
};

export default async function AdminTracerStudyPage() {
  await requireStaff();

  const [total, employmentGroups, fieldMatchGroups, waitAgg, responses] =
    await Promise.all([
      prisma.tracerStudy.count(),
      prisma.tracerStudy.groupBy({
        by: ["employmentStatus"],
        _count: { _all: true },
        orderBy: { _count: { employmentStatus: "desc" } },
      }),
      prisma.tracerStudy.groupBy({
        by: ["fieldMatch"],
        _count: { _all: true },
        orderBy: { _count: { fieldMatch: "desc" } },
      }),
      prisma.tracerStudy.aggregate({ _avg: { waitMonths: true } }),
      prisma.tracerStudy.findMany({
        orderBy: { updatedAt: "desc" },
        take: 25,
        include: {
          alumniProfile: {
            select: {
              angkatan: true,
              jurusan: true,
              user: { select: { name: true } },
            },
          },
        },
      }),
    ]);

  const employed = employmentGroups
    .filter((group) =>
      ["Bekerja", "Wiraswasta"].includes(group.employmentStatus),
    )
    .reduce((sum, group) => sum + group._count._all, 0);

  const aligned = fieldMatchGroups
    .filter((group) =>
      ["Sangat Sesuai", "Sesuai"].includes(group.fieldMatch ?? ""),
    )
    .reduce((sum, group) => sum + group._count._all, 0);

  const employmentRate = total > 0 ? Math.round((employed / total) * 100) : 0;
  const alignedRate = total > 0 ? Math.round((aligned / total) * 100) : 0;
  const averageWait = waitAgg._avg.waitMonths;

  const employmentMax = Math.max(
    1,
    ...employmentGroups.map((group) => group._count._all),
  );
  const fieldMatchMax = Math.max(
    1,
    ...fieldMatchGroups.map((group) => group._count._all),
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Laporan tracer study
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Ringkasan agregat data karier alumni. Data individual hanya
          ditampilkan untuk pengurus.
        </p>
      </div>

      {total === 0 ? (
        <EmptyState
          title="Belum ada respons tracer study"
          description="Data akan muncul setelah alumni mengisi formulir tracer study."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total respons" value={total} hint="Data individual" />
            <StatCard
              label="Bekerja / wiraswasta"
              value={`${employmentRate}%`}
              hint={`${employed} dari ${total} responden`}
              tone="sky"
            />
            <StatCard
              label="Rata-rata waktu tunggu"
              value={
                averageWait !== null && averageWait !== undefined
                  ? `${averageWait.toFixed(1)} bln`
                  : "—"
              }
              hint="Dari kelulusan hingga kerja pertama"
              tone="amber"
            />
            <StatCard
              label="Bidang sesuai"
              value={`${alignedRate}%`}
              hint="Sangat sesuai atau sesuai"
              tone="violet"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className={`${cardClass} p-5`}>
              <h3 className="text-base font-semibold text-slate-900">
                Status saat ini
              </h3>
              <ul className="mt-4 space-y-3">
                {employmentGroups.map((group) => (
                  <li key={group.employmentStatus}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-slate-700">
                        {group.employmentStatus}
                      </span>
                      <span className="text-xs text-slate-500">
                        {group._count._all} (
                        {Math.round((group._count._all / total) * 100)}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{
                          width: `${Math.max(
                            (group._count._all / employmentMax) * 100,
                            3,
                          )}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className={`${cardClass} p-5`}>
              <h3 className="text-base font-semibold text-slate-900">
                Kesesuaian bidang kerja
              </h3>
              <ul className="mt-4 space-y-3">
                {fieldMatchGroups
                  .filter((group) => group.fieldMatch)
                  .map((group) => (
                    <li key={group.fieldMatch}>
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium text-slate-700">
                          {group.fieldMatch}
                        </span>
                        <span className="text-xs text-slate-500">
                          {group._count._all} (
                          {Math.round((group._count._all / total) * 100)}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-sky-500"
                          style={{
                            width: `${Math.max(
                              (group._count._all / fieldMatchMax) * 100,
                              3,
                            )}%`,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                {fieldMatchGroups.every((group) => !group.fieldMatch) && (
                  <li className="text-sm text-slate-500">
                    Belum ada data kesesuaian bidang.
                  </li>
                )}
              </ul>
            </section>
          </div>

          <section className={`${cardClass} overflow-hidden`}>
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <h3 className="text-base font-semibold text-slate-900">
                Respons terbaru
              </h3>
              <Link
                href="/admin/alumni"
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                Lihat data alumni
              </Link>
            </div>

            <div className="overflow-x-auto border-t border-slate-100">
              <table className="w-full min-w-[880px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Alumni</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Perusahaan / posisi</th>
                    <th className="px-5 py-3 font-medium">Waktu tunggu</th>
                    <th className="px-5 py-3 font-medium">Kesesuaian</th>
                    <th className="px-5 py-3 font-medium">Diperbarui</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {responses.map((response) => (
                    <tr key={response.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-800">
                          {response.alumniProfile.user.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {response.alumniProfile.jurusan} ·{" "}
                          {response.alumniProfile.angkatan}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge
                          tone={
                            EMPLOYMENT_TONES[response.employmentStatus] ?? "slate"
                          }
                        >
                          {response.employmentStatus}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        <p>{response.company ?? "—"}</p>
                        <p className="text-slate-400">
                          {response.position ?? ""}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {response.waitMonths !== null
                          ? `${response.waitMonths} bulan`
                          : "—"}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {response.fieldMatch ?? "—"}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {formatDate(response.updatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}