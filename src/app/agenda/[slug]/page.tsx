/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isStaff } from "@/lib/dal";
import { Badge, statusTone } from "@/components/badge";
import { toggleRsvpAction } from "@/lib/actions/rsvp";
import {
  primaryButtonClass,
  secondaryButtonClass,
  successBannerClass,
  errorBannerClass,
} from "@/lib/ui";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ rsvp?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await prisma.event.findUnique({
    where: { slug },
    select: { title: true, description: true, status: true },
  });

  if (!event || event.status !== "PUBLISHED") {
    return { title: "Agenda" };
  }

  return { title: event.title, description: event.description.slice(0, 160) };
}

export default async function EventDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { rsvp } = await searchParams;

  const [event, viewer] = await Promise.all([
    prisma.event.findUnique({
      where: { slug },
      include: { _count: { select: { rsvps: true } } },
    }),
    getCurrentUser(),
  ]);

  if (!event) notFound();

  const staff = viewer ? isStaff(viewer.role) : false;
  if (event.status !== "PUBLISHED" && !staff) notFound();

  const now = new Date();
  const isUpcoming = event.startAt >= now;

  const viewerRsvp = viewer
    ? await prisma.eventRsvp.findUnique({
        where: {
          eventId_userId: { eventId: event.id, userId: viewer.id },
        },
        select: { id: true },
      })
    : null;

  const registered = event._count.rsvps;
  const remaining =
    event.quota === null ? null : Math.max(event.quota - registered, 0);

  const related = await prisma.event.findMany({
    where: {
      status: "PUBLISHED",
      NOT: { id: event.id },
      startAt: { gte: now },
    },
    orderBy: { startAt: "asc" },
    take: 2,
    select: { title: true, slug: true, location: true, startAt: true },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/agenda"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
            <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Semua agenda
        </Link>

        {staff && (
          <Link
            href={`/admin/agenda/${event.id}`}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Edit agenda
          </Link>
        )}
      </div>

      {event.status !== "PUBLISHED" && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Agenda ini masih berstatus draf dan hanya dapat dilihat oleh pengurus.
        </div>
      )}

      {rsvp === "ok" && (
        <div className={`${successBannerClass} mt-4`}>
          Pendaftaran berhasil. Sampai jumpa di kegiatan!
        </div>
      )}
      {rsvp === "cancelled" && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          Pendaftaran Anda telah dibatalkan.
        </div>
      )}
      {rsvp === "full" && (
        <div className={errorBannerClass}>
          Maaf, kuota peserta sudah penuh.
        </div>
      )}
      {rsvp === "closed" && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Kegiatan ini sudah berlalu; pendaftaran ditutup.
        </div>
      )}

      {event.coverImage && (
        <img
          src={event.coverImage}
          alt={event.title}
          className="mt-6 aspect-[2/1] w-full rounded-2xl object-cover shadow-sm"
        />
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Badge tone={statusTone(event.status)}>
          {event.status === "PUBLISHED" ? "Terbit" : "Draf"}
        </Badge>
        <Badge tone={isUpcoming ? "emerald" : "slate"}>
          {isUpcoming ? "Akan datang" : "Telah berlalu"}
        </Badge>
        {remaining === 0 && <Badge tone="red">Kuota penuh</Badge>}
      </div>

      <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
        {event.title}
      </h1>

      <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M8 3v4M16 3v4M3 10h18" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Waktu
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-800">
              {formatDateTime(event.startAt)}
              {event.endAt && ` — ${formatDateTime(event.endAt)}`}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <path d="M12 21s-7-5.2-7-11a7 7 0 1 1 14 0c0 5.8-7 11-7 11Z" strokeLinejoin="round" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Lokasi
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-800">
              {event.location}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" strokeLinecap="round" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Peserta
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-800">
              {registered} terdaftar
              {event.quota !== null ? ` dari ${event.quota} kuota` : " (tanpa kuota)"}
            </p>
          </div>
        </div>
      </div>

      <div className="article-content mt-8 text-[15px] leading-relaxed text-slate-700">
        {event.description}
      </div>

      <section className="mt-8 rounded-2xl border border-brand-200 bg-brand-50 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-brand-900">RSVP kegiatan</h2>
            <p className="mt-1 text-sm text-brand-800">
              {isUpcoming
                ? remaining === null
                  ? "Tidak ada batas peserta. Daftarkan diri Anda untuk hadir."
                  : remaining > 0
                    ? `Tersisa ${remaining} tempat dari kuota ${event.quota} peserta.`
                    : "Kuota peserta sudah penuh."
                : "Kegiatan ini sudah berlalu."}
            </p>
          </div>
          {viewerRsvp && <Badge tone="emerald">Anda terdaftar</Badge>}
        </div>

        <div className="mt-4">
          {!isUpcoming ? (
            <p className="text-sm text-brand-800">
              Pendaftaran ditutup karena kegiatan telah selesai.
            </p>
          ) : !viewer ? (
            <Link
              href={`/login?next=${encodeURIComponent(`/agenda/${event.slug}`)}`}
              className={secondaryButtonClass}
            >
              Masuk untuk mendaftar
            </Link>
          ) : viewerRsvp ? (
            <form action={toggleRsvpAction}>
              <input type="hidden" name="eventId" value={event.id} />
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg border border-brand-300 bg-white px-4 py-2.5 text-sm font-semibold text-brand-800 transition hover:bg-brand-100"
              >
                Batalkan pendaftaran
              </button>
            </form>
          ) : remaining === 0 ? (
            <button
              type="button"
              disabled
              className={`${primaryButtonClass} cursor-not-allowed opacity-60`}
            >
              Kuota penuh
            </button>
          ) : (
            <form action={toggleRsvpAction}>
              <input type="hidden" name="eventId" value={event.id} />
              <button type="submit" className={primaryButtonClass}>
                Daftar / RSVP
              </button>
            </form>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-8">
          <h2 className="text-lg font-semibold text-slate-900">Agenda lainnya</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/agenda/${item.slug}`}
                className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300"
              >
                <p className="text-xs text-slate-500">
                  {formatDateTime(item.startAt)}
                </p>
                <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-brand-700">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{item.location}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}