import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/stat-card";
import { Avatar } from "@/components/avatar";
import { Badge, statusTone } from "@/components/badge";
import { formatDate, formatDateTime } from "@/lib/utils";
import { cardClass } from "@/lib/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ringkasan Admin" };

export default async function AdminDashboardPage() {
  await requireStaff();

  const now = new Date();

  const [
    alumniCount,
    publicCount,
    newsPublished,
    newsDraft,
    upcomingEvents,
    tracerCount,
    recentAlumni,
    recentNews,
    recentTracer,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "ALUMNI" } }),
    prisma.alumniProfile.count({ where: { isPublic: true } }),
    prisma.news.count({ where: { status: "PUBLISHED" } }),
    prisma.news.count({ where: { status: "DRAFT" } }),
    prisma.event.count({
      where: { status: "PUBLISHED", startAt: { gte: now } },
    }),
    prisma.tracerStudy.count(),
    prisma.user.findMany({
      where: { role: "ALUMNI" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        profile: {
          select: { angkatan: true, jurusan: true, isPublic: true },
        },
      },
    }),
    prisma.news.findMany({
      orderBy: { createdAt: "desc" },
      take: 4,
      select: {
        id: true,
        title: true,
        status: true,
        publishedAt: true,
        createdAt: true,
      },
    }),
    prisma.tracerStudy.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: {
        id: true,
        employmentStatus: true,
        company: true,
        updatedAt: true,
        alumniProfile: {
          select: { user: { select: { name: true } } },
        },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Ringkasan
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Pantau data alumni, konten, dan respons tracer study.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Alumni terdaftar" value={alumniCount} hint={`${publicCount} profil publik`} />
        <StatCard label="Berita" value={newsPublished} hint={`${newsDraft} draf`} tone="sky" />
        <StatCard label="Agenda mendatang" value={upcomingEvents} tone="amber" hint="Berstatus terbit" />
        <StatCard label="Respons tracer" value={tracerCount} tone="violet" hint="Total data masuk" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900">
              Alumni terbaru
            </h3>
            <Link href="/admin/alumni" className="text-xs font-semibold text-brand-700 hover:underline">
              Lihat semua
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-slate-100">
            {recentAlumni.map((alumni) => (
              <li key={alumni.id} className="flex items-center gap-3 py-3">
                <Avatar name={alumni.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {alumni.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {alumni.profile
                      ? `${alumni.profile.jurusan} · ${alumni.profile.angkatan}`
                      : "Profil belum lengkap"}
                  </p>
                </div>
                <div className="text-right">
                  <Badge tone={alumni.profile?.isPublic ? "emerald" : "slate"}>
                    {alumni.profile?.isPublic ? "Publik" : "Privat"}
                  </Badge>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {formatDate(alumni.createdAt)}
                  </p>
                </div>
              </li>
            ))}
            {recentAlumni.length === 0 && (
              <li className="py-6 text-center text-sm text-slate-500">
                Belum ada alumni terdaftar.
              </li>
            )}
          </ul>
        </section>

        <section className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900">
              Tracer study terbaru
            </h3>
            <Link href="/admin/tracer-study" className="text-xs font-semibold text-brand-700 hover:underline">
              Lihat laporan
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-slate-100">
            {recentTracer.map((tracer) => (
              <li key={tracer.id} className="py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {tracer.alumniProfile.user.name}
                  </p>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {formatDate(tracer.updatedAt)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {tracer.employmentStatus}
                  {tracer.company ? ` · ${tracer.company}` : ""}
                </p>
              </li>
            ))}
            {recentTracer.length === 0 && (
              <li className="py-6 text-center text-sm text-slate-500">
                Belum ada respons tracer study.
              </li>
            )}
          </ul>
        </section>
      </div>

      <section className={`${cardClass} p-5`}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900">
            Konten terbaru
          </h3>
          <Link href="/admin/berita" className="text-xs font-semibold text-brand-700 hover:underline">
            Kelola berita
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
                <th className="pb-2 font-medium">Judul</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentNews.map((news) => (
                <tr key={news.id}>
                  <td className="py-3 pr-4">
                    <Link
                      href={`/admin/berita/${news.id}`}
                      className="font-medium text-slate-800 hover:text-brand-700"
                    >
                      {news.title}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">
                    <Badge tone={statusTone(news.status)}>
                      {news.status === "PUBLISHED" ? "Terbit" : "Draf"}
                    </Badge>
                  </td>
                  <td className="py-3 text-xs text-slate-500">
                    {formatDateTime(news.publishedAt ?? news.createdAt)}
                  </td>
                </tr>
              ))}
              {recentNews.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-6 text-center text-slate-500">
                    Belum ada berita.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/admin/berita/baru" className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
          Tulis berita
        </Link>
        <Link href="/admin/agenda/baru" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          Tambah agenda
        </Link>
        <Link href="/admin/alumni" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          Kelola alumni
        </Link>
      </div>
    </div>
  );
}