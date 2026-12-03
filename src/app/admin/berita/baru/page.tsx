import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/dal";
import { NewsForm } from "@/components/news-form";

export const metadata: Metadata = { title: "Tulis Berita" };

export default async function NewNewsPage() {
  await requireStaff("/admin/berita/baru");

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/berita"
          className="text-sm font-medium text-slate-600 hover:text-brand-700"
        >
          ← Kembali ke daftar berita
        </Link>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Tulis berita
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Anda dapat menyimpan sebagai draf terlebih dahulu sebelum
          menerbitkan.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <NewsForm
          defaults={{
            title: "",
            excerpt: "",
            content: "",
            status: "DRAFT",
            coverImage: null,
            publishedAt: "",
          }}
        />
      </div>
    </div>
  );
}