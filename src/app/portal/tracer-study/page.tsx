import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { TracerStudyForm } from "@/components/tracer-study-form";
import { EmptyState } from "@/components/empty-state";
import { successBannerClass } from "@/lib/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tracer Study" };

export default async function PortalTracerStudyPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await requireUser("/portal/tracer-study");
  const { saved } = await searchParams;

  const profile = await prisma.alumniProfile.findUnique({
    where: { userId: user.id },
    include: { tracerStudies: true },
  });

  const tracer = profile?.tracerStudies[0] ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Tracer study
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Isi data karier Anda setelah lulus. Informasi ini digunakan secara
          agregat untuk mengevaluasi relevansi kurikulum dan layanan kampus.
          Anda dapat memperbarui data kapan saja.
        </p>
      </div>

      {saved === "1" && (
        <div className={successBannerClass}>
          Tracer study berhasil disimpan. Terima kasih atas kontribusi Anda.
        </div>
      )}

      {!profile ? (
        <EmptyState
          title="Lengkapi profil dulu"
          description="Tracer study terhubung dengan profil alumni. Lengkapi profil Anda terlebih dahulu."
          actionLabel="Lengkapi profil"
          actionHref="/portal/profil"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <TracerStudyForm
              defaults={
                tracer
                  ? {
                      graduationYear: tracer.graduationYear,
                      employmentStatus: tracer.employmentStatus,
                      company: tracer.company,
                      position: tracer.position,
                      salaryRange: tracer.salaryRange,
                      waitMonths: tracer.waitMonths,
                      fieldMatch: tracer.fieldMatch,
                      feedback: tracer.feedback,
                    }
                  : null
              }
            />
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">
                Mengapa tracer study?
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
                <li className="flex gap-2">
                  <span className="text-brand-600">✓</span>
                  Membantu kampus mengevaluasi kurikulum.
                </li>
                <li className="flex gap-2">
                  <span className="text-brand-600">✓</span>
                  Menjadi data resmi akreditasi dan pelaporan.
                </li>
                <li className="flex gap-2">
                  <span className="text-brand-600">✓</span>
                  Mendukung layanan karier bagi alumni baru.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-brand-200 bg-brand-50 p-5">
              <h3 className="text-sm font-semibold text-brand-900">
                Privasi data
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-brand-800">
                Data individual tidak ditampilkan ke publik. Laporan hanya
                disajikan dalam bentuk agregat untuk pengurus.
              </p>
              <Link
                href="/portal/profil"
                className="mt-3 inline-flex text-xs font-semibold text-brand-700 hover:underline"
              >
                Atur visibilitas profil →
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}