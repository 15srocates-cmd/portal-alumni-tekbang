import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { EventCard } from "@/components/event-card";
import { EmptyState } from "@/components/empty-state";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Agenda Kegiatan",
  description: "Reuni, seminar, dan kegiatan komunitas alumni yang akan datang.",
};

export default async function EventsPage() {
  const now = new Date();

  const [upcoming, past] = await Promise.all([
    prisma.event.findMany({
      where: { status: "PUBLISHED", startAt: { gte: now } },
      orderBy: { startAt: "asc" },
      take: 12,
      select: {
        title: true,
        slug: true,
        description: true,
        location: true,
        startAt: true,
        coverImage: true,
        quota: true,
      },
    }),
    prisma.event.findMany({
      where: { status: "PUBLISHED", startAt: { lt: now } },
      orderBy: { startAt: "desc" },
      take: 6,
      select: { title: true, slug: true, location: true, startAt: true },
    }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
          Agenda
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Kegiatan alumni
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Reuni, seminar, karier fair, dan kegiatan komunitas lainnya. Temukan
          kesempatan untuk bertemu kembali dan memperluas jaringan.
        </p>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-slate-900">Akan datang</h2>
        <div className="mt-4">
          {upcoming.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {upcoming.map((event) => (
                <EventCard key={event.slug} event={event} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Belum ada agenda mendatang"
              description="Pantau halaman ini untuk informasi kegiatan berikutnya."
            />
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-8">
          <h2 className="text-lg font-semibold text-slate-900">Telah berlalu</h2>
          <ul className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {past.map((event) => (
              <li key={event.slug}>
                <Link
                  href={`/agenda/${event.slug}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 transition hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {event.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {event.location}
                    </p>
                  </div>
                  <p className="text-xs text-slate-400">
                    {formatDateTime(event.startAt)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}