import Link from "next/link";
import { formatDate } from "@/lib/utils";

type AnnouncementCardProps = {
  announcement: {
    title: string;
    slug: string;
    company: string;
    location: string;
    type: string;
    salary: string | null;
    source: string;
    authorName: string;
    createdAt: Date | string;
  };
};

const sourceStyles: Record<string, string> = {
  PENGURUS: "bg-brand-100 text-brand-800",
  ANGGOTA: "bg-sky-100 text-sky-700",
};

export function AnnouncementCard({ announcement }: AnnouncementCardProps) {
  return (
    <Link
      href={`/lowongan/${announcement.slug}`}
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            sourceStyles[announcement.source] ?? sourceStyles.ANGGOTA
          }`}
        >
          {announcement.source === "PENGURUS" ? "Pengurus" : "Anggota"}
        </span>
        <span className="text-[11px] text-slate-400">
          {formatDate(announcement.createdAt)}
        </span>
      </div>

      <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-slate-900 group-hover:text-brand-700">
        {announcement.title}
      </h3>
      <p className="mt-1 truncate text-sm font-medium text-slate-600">
        {announcement.company}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          {announcement.type}
        </span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          {announcement.location}
        </span>
      </div>

      <p className="mt-3 text-sm font-semibold text-brand-700">
        {announcement.salary ?? "Gaji tidak dicantumkan"}
      </p>

      <p className="mt-auto pt-4 text-xs text-slate-400">
        Dipasang oleh {announcement.authorName}
      </p>
    </Link>
  );
}