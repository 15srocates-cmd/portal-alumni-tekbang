"use client";

import { useActionState } from "react";
import { saveEventAction } from "@/lib/actions/admin";
import type { ActionState } from "@/lib/validation";
import { FieldError, FormAlert } from "@/components/form-feedback";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  textareaClass,
} from "@/lib/ui";

export type EventDefaults = {
  id?: string;
  title: string;
  description: string;
  location: string;
  startAt: string;
  endAt: string;
  quota: number | null;
  status: string;
  coverImage: string | null;
};

export function EventForm({ defaults }: { defaults: EventDefaults }) {
  const [state, action, pending] = useActionState<
    ActionState | undefined,
    FormData
  >(saveEventAction, undefined);

  return (
    <form action={action} className="space-y-6">
      <FormAlert message={state?.message} />

      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}

      <div>
        <label htmlFor="title" className={labelClass}>
          Nama kegiatan
        </label>
        <input
          id="title"
          name="title"
          required
          defaultValue={defaults.title}
          placeholder="Contoh: Reuni Akbar Angkatan 2010"
          className={inputClass}
        />
        <FieldError errors={state?.errors?.title} />
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Deskripsi
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={6}
          defaultValue={defaults.description}
          placeholder="Informasi lengkap mengenai kegiatan"
          className={textareaClass}
        />
        <FieldError errors={state?.errors?.description} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="location" className={labelClass}>
            Lokasi
          </label>
          <input
            id="location"
            name="location"
            required
            defaultValue={defaults.location}
            placeholder="Gedung / kota"
            className={inputClass}
          />
          <FieldError errors={state?.errors?.location} />
        </div>

        <div>
          <label htmlFor="status" className={labelClass}>
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={defaults.status}
            className={inputClass}
          >
            <option value="DRAFT">Draf</option>
            <option value="PUBLISHED">Terbit</option>
          </select>
          <FieldError errors={state?.errors?.status} />
        </div>

        <div>
          <label htmlFor="quota" className={labelClass}>
            Kuota peserta{" "}
            <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <input
            id="quota"
            name="quota"
            type="number"
            min={1}
            max={100000}
            defaultValue={defaults.quota ?? ""}
            placeholder="Contoh: 150"
            className={inputClass}
          />
          <FieldError errors={state?.errors?.quota} />
          <p className="mt-1 text-xs text-slate-400">
            Kosongkan jika tidak ada batas peserta.
          </p>
        </div>

        <div>
          <label htmlFor="startAt" className={labelClass}>
            Mulai
          </label>
          <input
            id="startAt"
            name="startAt"
            type="datetime-local"
            required
            defaultValue={defaults.startAt}
            className={inputClass}
          />
          <FieldError errors={state?.errors?.startAt} />
        </div>

        <div>
          <label htmlFor="endAt" className={labelClass}>
            Selesai <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <input
            id="endAt"
            name="endAt"
            type="datetime-local"
            defaultValue={defaults.endAt}
            className={inputClass}
          />
          <FieldError errors={state?.errors?.endAt} />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="coverImage" className={labelClass}>
            URL gambar sampul <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <input
            id="coverImage"
            name="coverImage"
            type="url"
            defaultValue={defaults.coverImage ?? ""}
            placeholder="https://..."
            className={inputClass}
          />
          <FieldError errors={state?.errors?.coverImage} />
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Menyimpan…" : defaults.id ? "Simpan perubahan" : "Simpan agenda"}
        </button>
      </div>
    </form>
  );
}