import type { Metadata } from "next";
import { AboutTabs } from "@/components/about-tabs";

export const metadata: Metadata = {
  title: "Tentang Ikatan Alumni",
  description:
    "Profil, visi, misi, nilai, dan sejarah Ikatan Alumni Pendidikan Teknik Bangunan FPTI UPI.",
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
          Organisasi
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Tentang Ikatan Alumni
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Informasi organisasi, dokumen dasar, dan susunan pengurus. Sebagian
          teks merupakan ringkasan untuk portal ini, bukan dokumen resmi.
        </p>
      </div>

      <AboutTabs />

      <div className="mt-6">{children}</div>
    </div>
  );
}