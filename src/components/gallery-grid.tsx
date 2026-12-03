"use client";

import { useEffect, useMemo, useState } from "react";
import type { GalleryPhoto } from "@/content/gallery";

interface GalleryGridProps {
  photos: GalleryPhoto[];
  showFilters?: boolean;
}

function formatAngkatanLabel(angkatan: string) {
  return /angkatan|tepang/i.test(angkatan) ? angkatan : `Angkatan ${angkatan}`;
}

export function GalleryGrid({ photos, showFilters = true }: GalleryGridProps) {
  const [selectedAngkatan, setSelectedAngkatan] = useState("Semua");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filters = useMemo(() => {
    const unique = Array.from(new Set(photos.map((p) => p.angkatan))).sort();
    return ["Semua", ...unique];
  }, [photos]);

  const filtered = useMemo(() => {
    if (!showFilters || selectedAngkatan === "Semua") return photos;
    return photos.filter((p) => p.angkatan === selectedAngkatan);
  }, [photos, selectedAngkatan, showFilters]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
      }
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev !== null && prev < filtered.length - 1 ? prev + 1 : prev
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, filtered.length]);

  const activePhoto =
    lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  return (
    <div>
      {showFilters && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {filters.map((item) => {
            const active = item === selectedAngkatan;
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setSelectedAngkatan(item);
                  setLightboxIndex(null);
                }}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-brand-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700"
                }`}
              >
                {item === "Semua" ? "Semua" : formatAngkatanLabel(item)}
              </button>
            );
          })}
          <span className="ml-auto text-xs font-medium text-slate-500">
            {filtered.length} foto
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setLightboxIndex(index)}
            className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur">
                {formatAngkatanLabel(photo.angkatan)}
              </span>
            </div>
            <div className="p-3.5">
              <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-brand-700">
                {photo.title}
              </h3>
              <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                {photo.caption}
              </p>
            </div>
          </button>
        ))}
      </div>

      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="mb-3 flex w-full max-w-5xl items-center justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-sm">
              <span className="rounded-full bg-white/15 px-3 py-1 font-semibold">
                {formatAngkatanLabel(activePhoto.angkatan)}
              </span>
              <span className="text-white/75">
                {lightboxIndex + 1} / {filtered.length}
              </span>
            </div>
            <button
              type="button"
              aria-label="Tutup"
              onClick={() => setLightboxIndex(null)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-xl text-white transition hover:bg-white/25"
            >
              ×
            </button>
          </div>

          <div
            className="relative flex w-full max-w-5xl flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {lightboxIndex > 0 && (
              <button
                type="button"
                aria-label="Foto sebelumnya"
                onClick={() => setLightboxIndex(lightboxIndex - 1)}
                className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-2xl text-white transition hover:bg-white/25"
              >
                ‹
              </button>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto.src}
              alt={activePhoto.title}
              className="max-h-[72vh] max-w-full rounded-xl object-contain"
            />
            {lightboxIndex < filtered.length - 1 && (
              <button
                type="button"
                aria-label="Foto berikutnya"
                onClick={() => setLightboxIndex(lightboxIndex + 1)}
                className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-2xl text-white transition hover:bg-white/25"
              >
                ›
              </button>
            )}
          </div>

          <div
            className="mt-3 w-full max-w-5xl text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold">{activePhoto.title}</h3>
            <p className="mt-1 text-sm text-white/75">{activePhoto.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
}
