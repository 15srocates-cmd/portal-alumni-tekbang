"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/lib/actions/portal";
import type { ActionState } from "@/lib/validation";
import { FieldError, FormAlert } from "@/components/form-feedback";
import { PhotoUpload } from "@/components/photo-upload";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  textareaClass,
} from "@/lib/ui";

type ProfileDefaults = {
  name: string;
  email: string;
  profile: {
    nim: string | null;
    angkatan: number;
    jurusan: string;
    fakultas: string | null;
    noHp: string | null;
    alamat: string | null;
    pekerjaan: string | null;
    perusahaan: string | null;
    jabatan: string | null;
    linkedin: string | null;
    bio: string | null;
    photoUrl: string | null;
    isPublic: boolean;
  } | null;
};

const CURRENT_YEAR = new Date().getFullYear();

export function ProfileForm({ defaults }: { defaults: ProfileDefaults }) {
  const [state, action, pending] = useActionState<
    ActionState | undefined,
    FormData
  >(updateProfileAction, undefined);

  const profile = defaults.profile;

  return (
    <form action={action} className="space-y-8">
      <FormAlert message={state?.message} />

      <section className="space-y-5 border-b border-slate-200 pb-8">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Foto profil</h2>
          <p className="mt-1 text-sm text-slate-500">
            Foto akan tampil di direktori alumni dan halaman profil publik.
          </p>
        </div>
        <PhotoUpload
          name="photoUrl"
          initialUrl={profile?.photoUrl ?? null}
          fallbackName={defaults.name}
        />
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Data pribadi</h2>
          <p className="mt-1 text-sm text-slate-500">
            Informasi ini akan tampil di direktori alumni jika profil
            dipublikasikan.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={labelClass}>
              Nama lengkap
            </label>
            <input
              id="name"
              name="name"
              defaultValue={defaults.name}
              required
              className={inputClass}
            />
            <FieldError errors={state?.errors?.name} />
          </div>

          <div>
            <label htmlFor="email-display" className={labelClass}>
              Email
            </label>
            <input
              id="email-display"
              defaultValue={defaults.email}
              disabled
              className={`${inputClass} bg-slate-50 text-slate-500`}
            />
            <p className="mt-1 text-xs text-slate-400">
              Email tidak dapat diubah dari halaman ini.
            </p>
          </div>

          <div>
            <label htmlFor="noHp" className={labelClass}>
              Nomor HP
            </label>
            <input
              id="noHp"
              name="noHp"
              type="tel"
              defaultValue={profile?.noHp ?? ""}
              placeholder="08xxxxxxxxxx"
              className={inputClass}
            />
            <FieldError errors={state?.errors?.noHp} />
          </div>

          <div>
            <label htmlFor="linkedin" className={labelClass}>
              Tautan LinkedIn
            </label>
            <input
              id="linkedin"
              name="linkedin"
              type="url"
              defaultValue={profile?.linkedin ?? ""}
              placeholder="https://linkedin.com/in/..."
              className={inputClass}
            />
            <FieldError errors={state?.errors?.linkedin} />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="alamat" className={labelClass}>
              Alamat
            </label>
            <input
              id="alamat"
              name="alamat"
              defaultValue={profile?.alamat ?? ""}
              placeholder="Kota / alamat tempat tinggal"
              className={inputClass}
            />
            <FieldError errors={state?.errors?.alamat} />
          </div>
        </div>
      </section>

      <section className="space-y-5 border-t border-slate-200 pt-8">
        <h2 className="text-base font-semibold text-slate-900">Pendidikan</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="nim" className={labelClass}>
              NIM
            </label>
            <input
              id="nim"
              name="nim"
              defaultValue={profile?.nim ?? ""}
              className={inputClass}
            />
            <FieldError errors={state?.errors?.nim} />
          </div>

          <div>
            <label htmlFor="angkatan" className={labelClass}>
              Angkatan
            </label>
            <input
              id="angkatan"
              name="angkatan"
              type="number"
              min={1960}
              max={CURRENT_YEAR + 1}
              defaultValue={profile?.angkatan ?? ""}
              required
              className={inputClass}
            />
            <FieldError errors={state?.errors?.angkatan} />
          </div>

          <div>
            <label htmlFor="jurusan" className={labelClass}>
              Jurusan / Program studi
            </label>
            <input
              id="jurusan"
              name="jurusan"
              defaultValue={profile?.jurusan ?? ""}
              required
              className={inputClass}
            />
            <FieldError errors={state?.errors?.jurusan} />
          </div>

          <div>
            <label htmlFor="fakultas" className={labelClass}>
              Fakultas
            </label>
            <input
              id="fakultas"
              name="fakultas"
              defaultValue={profile?.fakultas ?? ""}
              className={inputClass}
            />
            <FieldError errors={state?.errors?.fakultas} />
          </div>
        </div>
      </section>

      <section className="space-y-5 border-t border-slate-200 pt-8">
        <h2 className="text-base font-semibold text-slate-900">Karier</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="pekerjaan" className={labelClass}>
              Pekerjaan / profesi
            </label>
            <input
              id="pekerjaan"
              name="pekerjaan"
              defaultValue={profile?.pekerjaan ?? ""}
              placeholder="Contoh: Software Engineer"
              className={inputClass}
            />
            <FieldError errors={state?.errors?.pekerjaan} />
          </div>

          <div>
            <label htmlFor="perusahaan" className={labelClass}>
              Perusahaan / instansi
            </label>
            <input
              id="perusahaan"
              name="perusahaan"
              defaultValue={profile?.perusahaan ?? ""}
              className={inputClass}
            />
            <FieldError errors={state?.errors?.perusahaan} />
          </div>

          <div>
            <label htmlFor="jabatan" className={labelClass}>
              Jabatan
            </label>
            <input
              id="jabatan"
              name="jabatan"
              defaultValue={profile?.jabatan ?? ""}
              className={inputClass}
            />
            <FieldError errors={state?.errors?.jabatan} />
          </div>
        </div>

        <div>
          <label htmlFor="bio" className={labelClass}>
            Bio singkat
          </label>
          <textarea
            id="bio"
            name="bio"
            defaultValue={profile?.bio ?? ""}
            rows={4}
            placeholder="Ceritakan singkat tentang perjalanan karier atau aktivitas Anda."
            className={textareaClass}
          />
          <FieldError errors={state?.errors?.bio} />
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <input
          id="isPublic"
          name="isPublic"
          type="checkbox"
          defaultChecked={profile?.isPublic ?? true}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        />
        <label htmlFor="isPublic" className="text-sm text-slate-700">
          <span className="font-medium">Tampilkan profil di direktori alumni</span>
          <span className="mt-0.5 block text-slate-500">
            Data kontak sensitif tetap hanya dapat dilihat oleh alumni yang
            sudah masuk.
          </span>
        </label>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Menyimpan…" : "Simpan profil"}
        </button>
      </div>
    </form>
  );
}