import type { Metadata } from "next";
import { AD_ARTICLES, ART_ARTICLES, type LegalArticle } from "@/content/organization";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "AD/ART",
  description:
    "Ringkasan Anggaran Dasar dan Anggaran Rumah Tangga Ikatan Alumni Tekbang.",
};

function LegalDocument({
  title,
  label,
  articles,
}: {
  title: string;
  label: string;
  articles: LegalArticle[];
}) {
  return (
    <section className={`${cardClass} p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <span className="rounded-full bg-brand-100 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-brand-800">
          {label}
        </span>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Ringkasan untuk portal. Bukan dokumen resmi.
      </p>

      <div className="mt-4 divide-y divide-slate-100">
        {articles.map((article) => (
          <details key={article.pasal} className="group py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-slate-800 marker:hidden hover:text-brand-700">
              <span>
                {article.pasal} — {article.judul}
              </span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {article.isi}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function AdArtPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900">
        Ringkasan Anggaran Dasar dan Anggaran Rumah Tangga. Teks lengkap dan
        pengesahan resmi disimpan oleh pengurus organisasi.
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <LegalDocument title="Anggaran Dasar" label="AD" articles={AD_ARTICLES} />
        <LegalDocument
          title="Anggaran Rumah Tangga"
          label="ART"
          articles={ART_ARTICLES}
        />
      </div>
    </div>
  );
}