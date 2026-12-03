import { prisma } from "@/lib/prisma";
import { ABOUT_INTRO } from "@/content/organization";
import { cardClass } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function AboutOverviewPage() {
  const [alumniCount, newsCount, announcementCount] = await Promise.all([
    prisma.alumniProfile.count(),
    prisma.news.count({ where: { status: "PUBLISHED" } }),
    prisma.announcement.count({ where: { status: "PUBLISHED" } }),
  ]);

  const stats = [
    { value: alumniCount, label: "Alumni dalam direktori" },
    { value: newsCount, label: "Berita terbit" },
    { value: announcementCount, label: "Lowongan aktif" },
  ];

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-hero via-hero to-hero-dark px-6 py-8 text-white sm:px-8">
          <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
            Selayang Pandang
          </span>
          <h2 className="mt-3 max-w-2xl text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
            {ABOUT_INTRO.title}
          </h2>
        </div>
        <div className="space-y-4 px-6 py-6 text-[15px] leading-relaxed text-slate-700 sm:px-8">
          {ABOUT_INTRO.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`${cardClass} px-5 py-6 text-center`}
          >
            <p className="text-3xl font-extrabold tracking-tight text-brand-700">
              {stat.value}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-[0.9fr_1.1fr]">
        <section className={`${cardClass} p-6`}>
          <h2 className="text-base font-bold uppercase tracking-wide text-brand-700">
            Visi
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-700">
            {ABOUT_INTRO.vision}
          </p>
        </section>

        <section className={`${cardClass} p-6`}>
          <h2 className="text-base font-bold uppercase tracking-wide text-brand-700">
            Misi
          </h2>
          <ol className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-slate-700">
            {ABOUT_INTRO.mission.map((item, index) => (
              <li key={item} className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-800">
                  {index + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className={`${cardClass} p-6`}>
        <h2 className="text-base font-bold uppercase tracking-wide text-brand-700">
          Nilai organisasi
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ABOUT_INTRO.values.map((value) => (
            <div
              key={value.name}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
                {value.name.charAt(0)}
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                {value.name}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {value.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${cardClass} p-6`}>
        <h2 className="text-base font-bold uppercase tracking-wide text-brand-700">
          Sejarah singkat
        </h2>
        <ol className="mt-5 space-y-5 border-l-2 border-brand-200 pl-5">
          {ABOUT_INTRO.history.map((item) => (
            <li key={item.year} className="relative">
              <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-brand-500 ring-2 ring-brand-200" />
              <p className="text-sm font-bold text-slate-900">{item.year}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {item.text}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}