import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isStaff, requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { AnnouncementForm } from "@/components/announcement-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit Lowongan" };

export default async function EditAnnouncementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/portal/lowongan");
  const { id } = await params;

  const announcement = await prisma.announcement.findUnique({ where: { id } });
  if (!announcement) notFound();

  if (announcement.authorId !== user.id && !isStaff(user.role)) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/portal/lowongan"
          className="text-sm font-medium text-slate-600 hover:text-brand-700"
        >
          ← Kembali ke lowongan saya
        </Link>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Edit lowongan
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Perbarui informasi lowongan. Perubahan langsung tampil di halaman
          publik setelah disimpan.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <AnnouncementForm
          defaults={{
            id: announcement.id,
            title: announcement.title,
            company: announcement.company,
            location: announcement.location,
            type: announcement.type,
            salary: announcement.salary,
            contact: announcement.contact,
            description: announcement.description,
          }}
          cancelHref="/portal/lowongan"
        />
      </div>
    </div>
  );
}