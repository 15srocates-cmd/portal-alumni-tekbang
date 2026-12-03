import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { deleteAnnouncementAction } from "@/lib/actions/announcements";
import { ConfirmButton } from "@/components/confirm-button";
import { EmptyState } from "@/components/empty-state";
import {
  dangerButtonClass,
  primaryButtonClass,
  successBannerClass,
  errorBannerClass,
} from "@/lib/ui";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Lowongan Saya" };

export default async function PortalAnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
}) {
  const user = await requireUser("/portal/lowongan");
  const params = await searchParams;

  const announcements = await prisma.announcement.findMany({
    where: { authorId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Lowongan saya
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Kelola lowongan yang Anda pasang di pengumuman komunitas.
          </p>
        </div>
        <Link href="/lowongan/baru" className={primaryButtonClass}>
          + Pasang lowongan
        </Link>
      </div>

      {params.saved === "1" && (
        <div className={successBannerClass}>Lowongan berhasil disimpan.</div>
      )}
      {params.deleted === "1" && (
        <div className={successBannerClass}>Lowongan berhasil dihapus.</div>
      )}
      {params.error === "forbidden" && (
        <div className={errorBannerClass}>
          Anda tidak berwenang menghapus lowongan tersebut.
        </div>
      )}

      {announcements.length > 0 ? (
        <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {announcements.map((announcement) => (
            <div
              key={announcement.id}
              className="flex flex-wrap items-start justify-between gap-4 px-5 py-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      announcement.source === "PENGURUS"
                        ? "bg-brand-100 text-brand-800"
                        : "bg-sky-100 text-sky-700"
                    }`}
                  >
                    {announcement.source === "PENGURUS" ? "Pengurus" : "Anggota"}
                  </span>
                  <span className="text-xs text-slate-400">
                    {formatDate(announcement.createdAt)}
                  </span>
                </div>
                <Link
                  href={`/lowongan/${announcement.slug}`}
                  className="mt-1.5 block text-base font-semibold text-slate-900 hover:text-brand-700"
                >
                  {announcement.title}
                </Link>
                <p className="text-sm text-slate-500">
                  {announcement.company} · {announcement.location} ·{" "}
                  {announcement.type}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href={`/portal/lowongan/${announcement.id}/edit`}
                  className="text-sm font-semibold text-brand-700 hover:underline"
                >
                  Edit
                </Link>
                <form action={deleteAnnouncementAction}>
                  <input type="hidden" name="id" value={announcement.id} />
                  <input
                    type="hidden"
                    name="next"
                    value="/portal/lowongan"
                  />
                  <ConfirmButton
                    message={`Hapus lowongan "${announcement.title}"?`}
                    className={dangerButtonClass}
                  >
                    Hapus
                  </ConfirmButton>
                </form>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Belum ada lowongan"
          description="Bagikan peluang kerja, magang, atau proyek dari jaringan Anda."
          actionLabel="Pasang lowongan"
          actionHref="/lowongan/baru"
        />
      )}
    </div>
  );
}