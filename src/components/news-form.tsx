"use client";

import { useActionState } from "react";
import { saveNewsAction } from "@/lib/actions/admin";
import type { ActionState } from "@/lib/validation";
import { FieldError, FormAlert } from "@/components/form-feedback";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  textareaClass,
} from "@/lib/ui";

export type NewsDefaults = {
  id?: string;
  title: string;
  excerpt: string;
  content: string;
  status: string;
  coverImage: string | null;
  publishedAt: string;
};

export function NewsForm({ defaults }: { defaults: NewsDefaults }) {
  const [state, action, pending] = useActionState<
    ActionState | undefined,
    FormData
  >(saveNewsAction, undefined);

  return (
    <form action={action} className="space-y-6">
      <FormAlert message={state?.message} />

      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}

      <div>
        <label htmlFor="title" className={labelClass}>
          Judul berita
        </label>
        <input
          id="title"
          name="title"
          required
          defaultValue={defaults.title}
          placeholder="Judul yang informatif"
          className={inputClass}
        />
        <FieldError errors={state?.errors?.title} />
      </div>

      <div>
        <label htmlFor="excerpt" className={labelClass}>
          Ringkasan
        </label>
        <textarea
          id="excerpt"
          name="excerpt"
          required
          rows={2}
          defaultValue={defaults.excerpt}
          placeholder="Ringkasan singkat yang tampil di daftar berita"
          className={textareaClass}
        />
        <FieldError errors={state?.errors?.excerpt} />
      </div>

      <div>
        <label htmlFor="content" className={labelClass}>
          Isi berita
        </label>
        <textarea
          id="content"
          name="content"
          required
          rows={14}
          defaultValue={defaults.content}
          placeholder="Tulis isi berita di sini. Gunakan baris baru untuk memisahkan paragraf."
          className={textareaClass}
        />
        <FieldError errors={state?.errors?.content} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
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
          <label htmlFor="publishedAt" className={labelClass}>
            Tanggal publikasi
          </label>
          <input
            id="publishedAt"
            name="publishedAt"
            type="datetime-local"
            defaultValue={defaults.publishedAt}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-slate-500">
            Kosongkan untuk menggunakan waktu saat ini ketika berita diterbitkan.
          </p>
          <FieldError errors={state?.errors?.publishedAt} />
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
          {pending ? "Menyimpan…" : defaults.id ? "Simpan perubahan" : "Terbitkan berita"}
        </button>
      </div>
    </form>
  );
}