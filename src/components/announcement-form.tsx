"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveAnnouncementAction } from "@/lib/actions/announcements";
import type { ActionState } from "@/lib/validation";
import { FieldError, FormAlert } from "@/components/form-feedback";
import {
  ANNOUNCEMENT_TYPES,
} from "@/lib/utils";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from "@/lib/ui";

export type AnnouncementDefaults = {
  id?: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string | null;
  contact: string;
  description: string;
};

export function AnnouncementForm({
  defaults,
  cancelHref = "/lowongan",
}: {
  defaults: AnnouncementDefaults;
  cancelHref?: string;
}) {
  const [state, action, pending] = useActionState<
    ActionState | undefined,
    FormData
  >(saveAnnouncementAction, undefined);

  return (
    <form action={action} className="space-y-6">
      <FormAlert message={state?.message} />

      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="title" className={labelClass}>
            Posisi
          </label>
          <input
            id="title"
            name="title"
            required
            defaultValue={defaults.title}
            placeholder="Contoh: Drafter Arsitektur"
            className={inputClass}
          />
          <FieldError errors={state?.errors?.title} />
        </div>

        <div>
          <label htmlFor="company" className={labelClass}>
            Perusahaan / instansi
          </label>
          <input
            id="company"
            name="company"
            required
            defaultValue={defaults.company}
            placeholder="Nama perusahaan"
            className={inputClass}
          />
          <FieldError errors={state?.errors?.company} />
        </div>

        <div>
          <label htmlFor="location" className={labelClass}>
            Lokasi
          </label>
          <input
            id="location"
            name="location"
            required
            defaultValue={defaults.location}
            placeholder="Contoh: Bandung"
            className={inputClass}
          />
          <FieldError errors={state?.errors?.location} />
        </div>

        <div>
          <label htmlFor="type" className={labelClass}>
            Jenis lowongan
          </label>
          <select
            id="type"
            name="type"
            defaultValue={defaults.type}
            className={inputClass}
          >
            {ANNOUNCEMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <FieldError errors={state?.errors?.type} />
        </div>

        <div>
          <label htmlFor="salary" className={labelClass}>
            Gaji / imbalan{" "}
            <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <input
            id="salary"
            name="salary"
            defaultValue={defaults.salary ?? ""}
            placeholder="Contoh: Rp 6–8 juta / bulan"
            className={inputClass}
          />
          <FieldError errors={state?.errors?.salary} />
        </div>

        <div>
          <label htmlFor="contact" className={labelClass}>
            Email kontak
          </label>
          <input
            id="contact"
            name="contact"
            type="email"
            required
            defaultValue={defaults.contact}
            className={inputClass}
          />
          <FieldError errors={state?.errors?.contact} />
          <p className="mt-1 text-xs text-slate-400">
            Kontak hanya ditampilkan kepada pengguna yang sudah masuk.
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Deskripsi lowongan
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={7}
          defaultValue={defaults.description}
          placeholder={"Tulis satu paragraf per baris.\nContoh: PT Ruang Karya membuka lowongan..."}
          className={textareaClass}
        />
        <FieldError errors={state?.errors?.description} />
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <Link href={cancelHref} className={secondaryButtonClass}>
          Batal
        </Link>
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending
            ? "Menyimpan…"
            : defaults.id
              ? "Simpan perubahan"
              : "Terbitkan lowongan"}
        </button>
      </div>
    </form>
  );
}