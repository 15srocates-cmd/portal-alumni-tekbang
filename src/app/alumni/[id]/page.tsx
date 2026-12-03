import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isStaff } from "@/lib/dal";
import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/badge";
import { cardClass, secondaryButtonClass } from "@/lib/ui";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const profile = await prisma.alumniProfile.findUnique({
    where: { id },
    select: {
      isPublic: true,
      jurusan: true,
      angkatan: true,
      user: { select: { name: true } },
    },
  });

  if (!profile || !profile.isPublic) {
    return { title: "Profil Alumni" };
  }

  return {
    title: `${profile.user.name} — Alumni ${profile.jurusan}`,
    description: `Profil alumni ${profile.user.name}, angkatan ${profile.angkatan}, jurusan ${profile.jurusan}.`,
  };
}

export default async function AlumniDetailPage({ params }: Props) {
  const { id } = await params;

  const [profile, viewer] = await Promise.all([
    prisma.alumniProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    }),
    getCurrentUser(),
  ]);

  if (!profile) notFound();

  const isOwner = viewer?.id === profile.userId;
  const staff = viewer ? isStaff(viewer.role) : false;

  if (!profile.isPublic && !isOwner && !staff) {
    notFound();
  }

  const canSeeContact = Boolean(viewer);
  const backHref = staff ? "/admin/alumni" : "/alumni";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
          <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Kembali ke direktori
      </Link>

      {!profile.isPublic && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Profil ini tidak dipublikasikan dan hanya dapat dilihat oleh pemilik
          akun serta pengurus.
        </div>
      )}

      <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="h-32 bg-gradient-to-r from-brand-800 via-brand-700 to-teal-600 sm:h-40" />

        <div className="px-6 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4 sm:-mt-14">
            <Avatar
              name={profile.user.name}
              photoUrl={profile.photoUrl}
              size="xl"
              className="ring-4 ring-white"
            />
            <div className="flex flex-wrap gap-2">
              {isOwner && (
                <Link href="/portal/profil" className={secondaryButtonClass}>
                  Edit profil
                </Link>
              )}
              {staff && (
                <Link href="/admin/alumni" className={secondaryButtonClass}>
                  Kelola alumni
                </Link>
              )}
            </div>
          </div>

          <div className="mt-4">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {profile.user.name}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {profile.pekerjaan
                ? `${profile.pekerjaan}${profile.perusahaan ? ` di ${profile.perusahaan}` : ""}`
                : "Alumni"}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone={profile.verified ? "emerald" : "amber"}>
                {profile.verified ? "Terverifikasi" : "Menunggu verifikasi"}
              </Badge>
              <Badge tone="slate">Angkatan {profile.angkatan}</Badge>
              <Badge tone="slate">{profile.jurusan}</Badge>
              {profile.fakultas && <Badge tone="slate">{profile.fakultas}</Badge>}
              {profile.nim && <Badge tone="sky">NIM {profile.nim}</Badge>}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-6">
          <section className={`${cardClass} p-6`}>
            <h2 className="text-base font-semibold text-slate-900">Tentang</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {profile.bio ||
                "Alumni ini belum menambahkan deskripsi tentang dirinya."}
            </p>
          </section>

          <section className={`${cardClass} p-6`}>
            <h2 className="text-base font-semibold text-slate-900">
              Informasi pendidikan &amp; karier
            </h2>

            <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {[
                { label: "Angkatan", value: String(profile.angkatan) },
                { label: "Jurusan", value: profile.jurusan },
                { label: "Fakultas", value: profile.fakultas },
                { label: "NIM", value: profile.nim },
                { label: "Pekerjaan", value: profile.pekerjaan },
                { label: "Bidang Kerja", value: profile.bidangKerja },
                { label: "Pendidikan Terakhir", value: profile.pendidikanTerakhir },
                { label: "Perusahaan", value: profile.perusahaan },
                { label: "Jabatan", value: profile.jabatan },
                { label: "Domisili", value: profile.alamat },
                { label: "SKA / Sertifikasi", value: profile.ska },
                { label: "Penguasaan Software", value: profile.penguasaanSoftware },
                { label: "Keterangan", value: profile.keterangan },
              ]
                .filter((item) => Boolean(item.value))
                .map((item) => (
                  <div key={item.label}>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      {item.label}
                    </dt>
                    <dd className="mt-1 whitespace-pre-line text-sm font-medium text-slate-800">
                      {item.value}
                    </dd>
                  </div>
                ))}
            </dl>

            {profile.portfolioUrl && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Portofolio
                </dt>
                <dd className="mt-1">
                  <a
                    href={
                      profile.portfolioUrl.startsWith("http")
                        ? profile.portfolioUrl
                        : `https://${profile.portfolioUrl}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-sm font-semibold text-brand-700 hover:underline"
                  >
                    {profile.portfolioUrl}
                  </a>
                </dd>
              </div>
            )}
          </section>

          {(profile.pengalamanProyek || profile.pengalamanMengajar) && (
            <section className={`${cardClass} p-6 space-y-5`}>
              <h2 className="text-base font-semibold text-slate-900">
                Pengalaman &amp; Portofolio
              </h2>
              {profile.pengalamanProyek && (
                <div>
                  <h3 className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Pengalaman Proyek / Lain-lain
                  </h3>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {profile.pengalamanProyek}
                  </p>
                </div>
              )}
              {profile.pengalamanMengajar && (
                <div>
                  <h3 className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Pengalaman Mengajar
                  </h3>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {profile.pengalamanMengajar}
                  </p>
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <section className={`${cardClass} p-6`}>
            <h2 className="text-base font-semibold text-slate-900">Kontak</h2>

            {canSeeContact ? (
              <ul className="mt-4 space-y-3 text-sm">
                {profile.claimed && !profile.user.email.endsWith("@unclaimed.tekbang.local") && (
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-slate-400" aria-hidden="true">
                      ✉
                    </span>
                    <a
                      href={`mailto:${profile.user.email}`}
                      className="break-all font-medium text-brand-700 hover:underline"
                    >
                      {profile.user.email}
                    </a>
                  </li>
                )}
                {!profile.claimed && (
                  <li className="rounded-lg bg-brand-50 p-3 text-xs text-slate-700">
                    Profil ini hasil impor data alumni dan belum diklaim.{" "}
                    <Link
                      href="/register"
                      className="font-semibold text-brand-700 hover:underline"
                    >
                      Klaim profil dengan NIM →
                    </Link>
                  </li>
                )}
                {profile.noHp && (
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-slate-400" aria-hidden="true">
                      ☎
                    </span>
                    <a
                      href={`tel:${profile.noHp}`}
                      className="font-medium text-slate-800 hover:text-brand-700"
                    >
                      {profile.noHp}
                    </a>
                  </li>
                )}
                {profile.alamat && (
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-slate-400" aria-hidden="true">
                      ⌖
                    </span>
                    <span className="text-slate-600">{profile.alamat}</span>
                  </li>
                )}
                {profile.linkedin && (
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-slate-400" aria-hidden="true">
                      in
                    </span>
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all font-medium text-brand-700 hover:underline"
                    >
                      Profil LinkedIn
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <div className="mt-4">
                <p className="text-sm leading-relaxed text-slate-600">
                  Informasi kontak hanya dapat dilihat oleh alumni yang sudah
                  masuk.
                </p>
                <Link
                  href={`/login?next=${encodeURIComponent(`/alumni/${profile.id}`)}`}
                  className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  Masuk untuk melihat kontak
                </Link>
              </div>
            )}
          </section>

          {profile.pekerjaan && (
            <section className={`${cardClass} p-6`}>
              <h2 className="text-base font-semibold text-slate-900">Karier</h2>
              <p className="mt-3 text-sm font-medium text-slate-800">
                {profile.pekerjaan}
              </p>
              {profile.perusahaan && (
                <p className="mt-1 text-sm text-slate-600">
                  {profile.perusahaan}
                </p>
              )}
              {profile.jabatan && (
                <p className="mt-1 text-xs text-slate-400">{profile.jabatan}</p>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}