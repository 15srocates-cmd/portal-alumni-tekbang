import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/dal";
import { EventForm } from "@/components/event-form";
import { formatDateInput } from "@/lib/utils";

export const metadata: Metadata = { title: "Tambah Agenda" };

export default async function NewEventPage() {
  await requireStaff("/admin/agenda/baru");

  const start = new Date();
  start.setDate(start.getDate() + 7);
  start.setHours(9, 0, 0, 0);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/agenda"
          className="text-sm font-medium text-slate-600 hover:text-brand-700"
        >
          ← Kembali ke daftar agenda
        </Link>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Tambah agenda
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Jadwalkan kegiatan alumni dan terbitkan saat informasi sudah final.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <EventForm
          defaults={{
            title: "",
            description: "",
            location: "",
            startAt: formatDateInput(start),
            endAt: "",
            quota: null,
            status: "DRAFT",
            coverImage: null,
          }}
        />
      </div>
    </div>
  );
}