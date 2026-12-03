import type { Metadata } from "next";
import { BOARD_MEMBERS } from "@/content/organization";
import { cardClass } from "@/lib/ui";
import { initials } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pengurus",
  description: "Susunan pengurus Ikatan Alumni Tekbang periode 2026–2028.",
};

export default function BoardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Susunan Pengurus
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Periode 2026–2028. Data pengurus pada portal demo ini bersifat
            contoh.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          Periode 2026–2028
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BOARD_MEMBERS.map((person) => (
          <article key={person.email} className={`${cardClass} p-5`}>
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
                {initials(person.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {person.name}
                </p>
                <p className="text-xs text-slate-500">
                  Angkatan {person.angkatan}
                </p>
              </div>
            </div>

            <p className="mt-4 inline-flex rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-semibold text-white">
              {person.role}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {person.focus}
            </p>
            <a
              href={`mailto:${person.email}`}
              className="mt-3 block truncate text-xs font-medium text-brand-700 hover:underline"
            >
              {person.email}
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}