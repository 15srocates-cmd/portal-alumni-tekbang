/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { formatDateTime } from "@/lib/utils";

type EventCardProps = {
  event: {
    title: string;
    slug: string;
    description: string;
    location: string;
    startAt: Date | string;
    coverImage: string | null;
    quota?: number | null;
  };
};

export function EventCard({ event }: EventCardProps) {
  const date = new Date(event.startAt);
  const day = new Intl.DateTimeFormat("id-ID", { day: "2-digit" }).format(date);
  const month = new Intl.DateTimeFormat("id-ID", { month: "short" })
    .format(date)
    .replace(".", "");

  return (
    <Link
      href={`/agenda/${event.slug}`}
      className="group flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300 hover:shadow-md"
    >
      <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl bg-brand-700 text-white">
        {event.coverImage ? (
          <img src={event.coverImage} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <>
            <span className="text-xl font-bold leading-none">{day}</span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide">
              {month}
            </span>
          </>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 group-hover:text-brand-700">
          {event.title}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
            <path d="M12 21s-7-5.2-7-11a7 7 0 1 1 14 0c0 5.8-7 11-7 11Z" strokeLinejoin="round" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
          <span className="truncate">{event.location}</span>
        </p>
        <p className="mt-1 text-xs text-slate-400">{formatDateTime(event.startAt)}</p>
        {event.quota ? (
          <p className="mt-0.5 text-[11px] text-slate-400">
            Kuota {event.quota} peserta
          </p>
        ) : null}
      </div>
    </Link>
  );
}