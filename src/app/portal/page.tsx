import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/badge";
import { cardClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ringkasan Portal" };

export default async function PortalDashboardPage() {
  const user = await requireUser();

  const profile = await prisma.alumniProfile.findUnique({
    where: { userId: user.id },
    include: { tracerStudies: true },
  });

  const tracer = profile?.tracerStudies[0] ?? null;

  const completenessFields = [
    profile?.noHp,
    profile?.pekerjaan,
    profile?.perusahaan,
    profile?.jabatan,
    profile?.alamat,
    profile?.bio,
    profile?.photoUrl,
    profile?.linkedin,
  ];
  const filled = completenessFields.filter(Boolean).length;
  const percentage = Math.round((filled / completenessFields.length) * 100);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-brand-900 p-6 text-white shadow-sm sm:p-8">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-500/20 blur-2xl" />
        <div className="relative">
          <p className="text-sm font-medium text-brand-200">
            Selamat datang kembali
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">
            {user.name.split(" ")[0]} 👋
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-brand-100">
            Lengkapi profil dan tracer study Anda agar tetap terhubung dengan
            jaringan alumni dan membantu almamater.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/portal/profil"
              className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-brand-900 hover:bg-brand-50"
            >
              Perbarui profil
            </Link>
            <Link
              href="/portal/tracer-study"
              className="rounded-lg border border-white/25 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Isi tracer study
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className={`${cardClass} p-6`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Kelengkapan profil
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Profil lengkap memudahkan alumni lain menemukan Anda.
              </p>
            </div>
            <span className="text-lg font-bold text-brand-700">
              {percentage}%
            </span>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-500 transition-all"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            {filled} dari {completenessFields.length} field terisi
          </p>

          <Link
            href="/portal/profil"
            className="mt-4 inline-flex text-sm font-semibold text-brand-700 hover:underline"
          >
            Lengkapi sekarang →
          </Link>
        </section>

        <section className={`${cardClass} p-6`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Status profil
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Visibilitas profil Anda di direktori alumni.
              </p>
            </div>
            <Badge tone={profile?.isPublic ? "emerald" : "slate"}>
              {profile?.isPublic ? "Publik" : "Disembunyikan"}
            </Badge>
          </div>

          <div className="mt-3">
            <Badge tone={profile?.verified ? "emerald" : "amber"}>
              {profile?.verified
                ? "Terverifikasi pengurus"
                : "Menunggu verifikasi pengurus"}
            </Badge>
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Angkatan</dt>
              <dd className="font-medium text-slate-800">
                {profile?.angkatan ?? "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Jurusan</dt>
              <dd className="text-right font-medium text-slate-800">
                {profile?.jurusan ?? "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Pekerjaan</dt>
              <dd className="text-right font-medium text-slate-800">
                {profile?.pekerjaan ?? "—"}
              </dd>
            </div>
          </dl>

          <Link
            href="/portal/profil"
            className="mt-4 inline-flex text-sm font-semibold text-brand-700 hover:underline"
          >
            Atur profil →
          </Link>
        </section>
      </div>

      <section className={`${cardClass} p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Tracer study
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Data karier Anda membantu evaluasi dan pengembangan almamater.
            </p>
          </div>
          {tracer && <Badge tone="emerald">Sudah diisi</Badge>}
        </div>

        {tracer ? (
          <div className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Status
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {tracer.employmentStatus}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Perusahaan
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {tracer.company || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Diperbarui
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatDate(tracer.updatedAt)}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
            Anda belum mengisi tracer study. Luangkan waktu beberapa menit
            untuk melengkapi data karier.
          </div>
        )}

        <div className="mt-5">
          <Link href="/portal/tracer-study" className={primaryButtonClass}>
            {tracer ? "Perbarui tracer study" : "Isi tracer study"}
          </Link>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/alumni" className={secondaryButtonClass}>
          Jelajahi direktori alumni
        </Link>
        <Link href="/berita" className={secondaryButtonClass}>
          Baca berita terbaru
        </Link>
        <Link href="/agenda" className={secondaryButtonClass}>
          Lihat agenda
        </Link>
      </div>
    </div>
  );
}