import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <p className="text-7xl font-bold tracking-tight text-brand-700">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
        Halaman yang Anda cari mungkin sudah dipindahkan, dihapus, atau tidak
        dipublikasikan.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Kembali ke beranda
        </Link>
        <Link
          href="/alumni"
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Lihat direktori alumni
        </Link>
      </div>
    </div>
  );
}