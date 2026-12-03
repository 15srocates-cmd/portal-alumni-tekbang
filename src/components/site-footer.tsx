import Link from "next/link";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t-4 border-brand-500 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            Wadah resmi alumni Pendidikan Teknik Bangunan FPTI UPI untuk tetap
            terhubung, berbagi informasi lowongan, dan berkontribusi bagi
            almamater.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Tautan
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/alumni" className="transition hover:text-brand-300">
                Direktori Alumni
              </Link>
            </li>
            <li>
              <Link href="/lowongan" className="transition hover:text-brand-300">
                Pengumuman &amp; Lowongan
              </Link>
            </li>
            <li>
              <Link href="/berita" className="transition hover:text-brand-300">
                Berita &amp; Informasi
              </Link>
            </li>
            <li>
              <Link href="/agenda" className="transition hover:text-brand-300">
                Agenda Kegiatan
              </Link>
            </li>
            <li>
              <Link href="/tentang" className="transition hover:text-brand-300">
                Tentang Ikatan Alumni
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Sekretariat
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li>Ikatan Alumni Tekbang</li>
            <li>Program Studi Pendidikan Teknik Bangunan</li>
            <li>FPTI Universitas Pendidikan Indonesia</li>
            <li>Jl. Dr. Setiabudi No. 229, Bandung</li>
            <li>alumni.tekbang@upi.edu</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} Ikatan Alumni Pendidikan Teknik
            Bangunan FPTI UPI. Seluruh hak cipta dilindungi.
          </p>
          <p>Dibangun untuk komunitas alumni Tekbang.</p>
        </div>
      </div>
    </footer>
  );
}