import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isStaff } from "@/lib/dal";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteAnnouncementAction } from "@/lib/actions/announcements";
import { dangerButtonClass, secondaryButtonClass, successBannerClass } from "@/lib/ui";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const announcement = await prisma.announcement.findUnique({
    where: { slug },
    select: { title: true, company: true, description: true, status: true },
  });

  if (!announcement || announcement.status !== "PUBLISHED") {
    return { title: "Lowongan" };
  }

  return {
    title: `${announcement.title} — ${announcement.company}`,
    description: announcement.description.slice(0, 160),
  };
}

export default async function AnnouncementDetailPage({
  params,
  searchParams,
}: Props) {
  const { slug } = await params;
  const { saved } = await searchParams;

  const [announcement, viewer] = await Promise.all([
    prisma.announcement.findUnique({ where: { slug } }),
    getCurrentUser(),
  ]);

  if (!announcement) notFound();

  const staff = viewer ? isStaff(viewer.role) : false;
  if (announcement.status !== "PUBLISHED" && !staff) notFound();

  const canManage =
    Boolean(viewer) && (staff || announcement.authorId === viewer?.id);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/lowongan"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
            <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Semua lowongan
        </Link>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/portal/lowongan/${announcement.id}/edit`}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Edit
            </Link>
            <form action={deleteAnnouncementAction}>
              <input type="hidden" name="id" value={announcement.id} />
              <input type="hidden" name="next" value="/lowongan" />
              <ConfirmButton
                message="Hapus lowongan ini? Tindakan ini tidak dapat dibatalkan."
                className={dangerButtonClass}
              >
                Hapus
              </ConfirmButton>
            </form>
          </div>
        )}
      </div>

      {saved === "1" && (
        <div className={`${successBannerClass} mt-4`}>
          Lowongan berhasil diterbitkan.
        </div>
      )}

      {announcement.status !== "PUBLISHED" && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Lowongan ini masih berstatus draf dan hanya dapat dilihat oleh pengurus.
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              announcement.source === "PENGURUS"
                ? "bg-brand-100 text-brand-800"
                : "bg-sky-100 text-sky-700"
            }`}
          >
            {announcement.source === "PENGURUS" ? "Pengurus" : "Anggota"}
          </span>
          <span className="text-xs text-slate-400">
            Dipasang {formatDate(announcement.createdAt)} oleh{" "}
            {announcement.authorName}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
          {announcement.title}
        </h1>
        <p className="mt-2 text-lg font-medium text-slate-600">
          {announcement.company}
        </p>

        <div className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Lokasi
            </p>
            <p className="mt-0.5 text-sm font-semibold text-slate-800">
              {announcement.location}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Jenis
            </p>
            <p className="mt-0.5 text-sm font-semibold text-slate-800">
              {announcement.type}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Gaji / imbalan
            </p>
            <p className="mt-0.5 text-sm font-semibold text-slate-800">
              {announcement.salary ?? "Tidak dicantumkan"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Sumber
            </p>
            <p className="mt-0.5 text-sm font-semibold text-slate-800">
              {announcement.source === "PENGURUS"
                ? "Pengurus Ikatan Alumni"
                : "Anggota Ikatan Alumni"}
            </p>
          </div>
        </div>

        <div className="article-content mt-8 text-[15px] leading-relaxed text-slate-700">
          {announcement.description}
        </div>

        <section className="mt-8 rounded-xl border border-brand-200 bg-brand-50 p-5">
          <h2 className="text-sm font-semibold text-brand-900">
            Kontak &amp; lamaran
          </h2>
          {viewer ? (
            <>
              <p className="mt-1 text-sm text-brand-800">
                Hubungi penulis lowongan melalui email berikut.
              </p>
              <a
                href={`mailto:${announcement.contact}`}
                className="mt-3 inline-flex rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                {announcement.contact}
              </a>
            </>
          ) : (
            <>
              <p className="mt-1 text-sm text-brand-800">
                Masuk ke portal alumni untuk melihat email kontak dan melamar.
              </p>
              <Link
                href={`/login?next=${encodeURIComponent(`/lowongan/${announcement.slug}`)}`}
                className={secondaryButtonClass}
              >
                Masuk untuk melihat kontak
              </Link>
            </>
          )}
        </section>
      </div>
    </div>
  );
}