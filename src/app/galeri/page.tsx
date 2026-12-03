import type { Metadata } from "next";
import { galleryPhotos } from "@/content/gallery";
import { GalleryGrid } from "@/components/gallery-grid";

export const metadata: Metadata = {
  title: "Galeri Aktivitas Angkatan",
  description:
    "Dokumentasi foto kegiatan, reuni, dan kebersamaan alumni Pendidikan Teknik Bangunan UPI Bandung lintas angkatan.",
};

export default function GaleriPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
          Dokumentasi Komunitas
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Galeri Aktivitas Angkatan
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Momen kebersamaan, silaturahmi, dan kegiatan alumni Pendidikan Teknik
          Bangunan UPI lintas angkatan. Klik foto untuk melihat ukuran penuh.
        </p>
      </div>

      <GalleryGrid photos={galleryPhotos} showFilters />
    </div>
  );
}
