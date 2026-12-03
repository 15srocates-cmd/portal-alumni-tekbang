import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/dal";
import { NewsCard } from "@/components/news-card";
import { EventCard } from "@/components/event-card";
import { AnnouncementCard } from "@/components/announcement-card";
import { EmptyState } from "@/components/empty-state";
import { GalleryGrid } from "@/components/gallery-grid";
import { galleryPhotos } from "@/content/gallery";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const now = new Date();

  const [
    viewer,
    alumniCount,
    newsCount,
    announcementCount,
    tracerCount,
    latestNews,
    upcomingEvents,
    latestAnnouncements,
  ] = await Promise.all([
    getCurrentUser(),
    prisma.alumniProfile.count(),
    prisma.news.count({ where: { status: "PUBLISHED" } }),
    prisma.announcement.count({ where: { status: "PUBLISHED" } }),
    prisma.tracerStudy.count(),
    prisma.news.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 3,
      select: {
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        publishedAt: true,
      },
    }),
    prisma.event.findMany({
      where: { status: "PUBLISHED", startAt: { gte: now } },
      orderBy: { startAt: "asc" },
      take: 3,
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
    prisma.announcement.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: {
        title: true,
        slug: true,
        company: true,
        location: true,
        type: true,
        salary: true,
        source: true,
        authorName: true,
        createdAt: true,
      },
    }),
  ]);

  const stats = [
    { value: alumniCount, label: "Alumni di direktori" },
    { value: announcementCount, label: "Lowongan aktif" },
    { value: newsCount, label: "Berita terbit" },
    { value: tracerCount, label: "Respons tracer study" },
  ];

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-hero via-hero to-hero-dark">
        <div className="absolute inset-0 hero-banner-texture opacity-80" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-24 pt-14 sm:px-6 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-300" />
              Portal Resmi Ikatan Alumni Tekbang
            </span>

            <p className="mt-6 text-sm font-semibold uppercase tracking-[0.22em] text-brand-200">
              Selamat datang
            </p>
            <h1 className="mt-2 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Ikatan Alumni{" "}
              <span className="text-brand-200">Pendidikan Teknik Bangunan</span>
            </h1>
            <p className="mt-3 text-sm font-medium text-white/80 sm:text-base">
              Fakultas Pendidikan Teknologi dan Kejuruan · Universitas
              Pendidikan Indonesia
            </p>

            <p className="mt-6 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              Direktori alumni, berita, agenda, lowongan, dan tracer study
              dalam satu portal. Tetap terhubung lintas angkatan dan tumbuh
              bersama almamater.
            </p>

            <div className="mt-7 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white backdrop-blur">
              {viewer ? (
                <p>
                  Halo, <span className="font-semibold">{viewer.name}</span>
                  <span className="mx-2 text-white/40">·</span>
                  {viewer.profile?.verified
                    ? "Profil terverifikasi"
                    : "Profil menunggu verifikasi"}
                </p>
              ) : (
                <p>Belum masuk · Silakan masuk untuk mengakses kontak alumni.</p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/alumni"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-brand-950 shadow-lg shadow-black/20 transition hover:bg-brand-400"
              >
                Jelajahi direktori
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                  <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <Link
                href={viewer ? "/portal" : "/register"}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
              >
                {viewer ? "Buka portal alumni" : "Daftar sebagai alumni"}
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-7 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
                FPTI · Universitas Pendidikan Indonesia
              </p>
              <p className="mt-4 text-4xl font-extrabold tracking-tight text-white">
                FPTI UPI
              </p>
              <p className="mt-1 text-2xl font-bold tracking-wide text-brand-200">
                TEKBANG
              </p>

              <div className="mt-7 grid grid-cols-2 gap-3">
                {stats.slice(0, 4).map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-white/15 bg-white/10 px-3 py-3"
                  >
                    <p className="text-xl font-extrabold text-white">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-white/65">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <Link
                href="/tentang"
                className="mt-5 inline-flex text-sm font-semibold text-brand-200 hover:text-white"
              >
                Kenali organisasi →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative -mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 shadow-lg md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white px-5 py-6 text-center sm:px-6">
              <p className="text-2xl font-extrabold tracking-tight text-brand-700 sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
              Kabar terbaru
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Berita &amp; informasi alumni
            </h2>
          </div>
          <Link
            href="/berita"
            className="text-sm font-semibold text-brand-700 hover:underline"
          >
            Semua berita →
          </Link>
        </div>

        <div className="mt-8">
          {latestNews.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-3">
              {latestNews.map((news) => (
                <NewsCard key={news.slug} news={news} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Belum ada berita terbit"
              description="Berita dan pengumuman akan muncul di sini setelah dipublikasikan."
            />
          )}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
                Jaringan karier
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Pengumuman &amp; lowongan terbaru
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600">
                Peluang dari pengurus dan anggota alumni. Masuk untuk melihat
                kontak penulis.
              </p>
            </div>
            <Link
              href="/lowongan"
              className="text-sm font-semibold text-brand-700 hover:underline"
            >
              Semua lowongan →
            </Link>
          </div>

          <div className="mt-8">
            {latestAnnouncements.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {latestAnnouncements.map((announcement) => (
                  <AnnouncementCard
                    key={announcement.slug}
                    announcement={announcement}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Belum ada lowongan"
                description="Lowongan yang dipasang pengurus dan anggota akan tampil di sini."
                actionLabel="Pasang lowongan"
                actionHref="/lowongan/baru"
              />
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-start">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
              Agenda
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Kegiatan mendatang
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              Reuni, workshop, dan gathering komunitas. Daftar melalui RSVP
              pada halaman agenda; kuota peserta ditampilkan secara langsung.
            </p>
            <Link
              href="/agenda"
              className="mt-5 inline-flex text-sm font-semibold text-brand-700 hover:underline"
            >
              Lihat seluruh agenda →
            </Link>
          </div>

          <div className="space-y-3">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map((event) => (
                <EventCard key={event.slug} event={event} />
              ))
            ) : (
              <EmptyState
                title="Belum ada agenda mendatang"
                description="Agenda kegiatan yang akan datang akan tampil di sini."
              />
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
              Dokumentasi
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Galeri aktivitas angkatan
            </h2>
          </div>
          <Link
            href="/galeri"
            className="text-sm font-semibold text-brand-700 hover:underline"
          >
            Lihat seluruh galeri ({galleryPhotos.length} foto) →
          </Link>
        </div>
        <GalleryGrid photos={galleryPhotos.slice(0, 6)} showFilters={false} />
      </section>

      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-brand-900">
          <div className="relative px-6 py-12 sm:px-10 lg:px-14">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-500/25 blur-3xl" />
            <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-200">
                  Kontribusi alumni
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Bantu almamater dengan tracer study
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-100">
                  Lengkapi data karier Anda. Informasi ini membantu Program
                  Studi Pendidikan Teknik Bangunan mengevaluasi kurikulum dan
                  meningkatkan relevansi pembelajaran bagi generasi berikutnya.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link
                  href="/portal/tracer-study"
                  className="inline-flex rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-900 shadow-sm transition hover:bg-brand-50"
                >
                  Isi tracer study
                </Link>
                <Link
                  href="/tentang"
                  className="inline-flex rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Tentang organisasi
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}