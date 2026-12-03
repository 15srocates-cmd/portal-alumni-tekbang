"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl">
        ⚠️
      </span>
      <h1 className="mt-5 text-2xl font-bold text-slate-900">
        Terjadi kesalahan
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
        Maaf, halaman ini tidak dapat dimuat saat ini. Silakan coba lagi. Jika
        masalah berlanjut, hubungi pengurus.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-7 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Coba lagi
      </button>
    </div>
  );
}