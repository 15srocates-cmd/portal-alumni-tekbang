import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { EventForm } from "@/components/event-form";
import { formatDateInput } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit Agenda" };

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaff();

  const { id } = await params;

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href="/admin/agenda"
            className="text-sm font-medium text-slate-600 hover:text-brand-700"
          >
            ← Kembali ke daftar agenda
          </Link>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Edit agenda
          </h2>
          <p className="mt-1 text-xs text-slate-500">Slug: /agenda/{event.slug}</p>
        </div>
        {event.status === "PUBLISHED" && (
          <Link
            href={`/agenda/${event.slug}`}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Lihat halaman publik
          </Link>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <EventForm
          defaults={{
            id: event.id,
            title: event.title,
            description: event.description,
            location: event.location,
            startAt: formatDateInput(event.startAt),
            endAt: event.endAt ? formatDateInput(event.endAt) : "",
            quota: event.quota,
            status: event.status,
            coverImage: event.coverImage,
          }}
        />
      </div>
    </div>
  );
}