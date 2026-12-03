import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { AnnouncementForm } from "@/components/announcement-form";
import { isStaff } from "@/lib/dal";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pasang Lowongan" };

export default async function NewAnnouncementPage() {
  const user = await requireUser("/lowongan/baru");
  const source = isStaff(user.role) ? "Pengurus" : "Anggota";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/lowongan"
        className="text-sm font-medium text-slate-600 hover:text-brand-700"
      >
        ← Kembali ke pengumuman
      </Link>

      <div className="mt-4">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
          Pasang lowongan
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Bagikan peluang karier
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Lowongan akan tampil sebagai berasal dari <strong>{source}</strong>{" "}
          atas nama {user.name}. Kontak hanya dapat dilihat oleh pengguna yang
          sudah masuk.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <AnnouncementForm
          defaults={{
            title: "",
            company: "",
            location: "",
            type: "Full-time",
            salary: null,
            contact: user.email,
            description: "",
          }}
        />
      </div>
    </div>
  );
}