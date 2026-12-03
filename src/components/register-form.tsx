"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/lib/actions/auth";
import type { ActionState } from "@/lib/validation";
import { FieldError, FormAlert } from "@/components/form-feedback";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

const CURRENT_YEAR = new Date().getFullYear();

export function RegisterForm() {
  const [state, action, pending] = useActionState<
    ActionState | undefined,
    FormData
  >(registerAction, undefined);

  return (
    <form action={action} className="space-y-5">
      <FormAlert message={state?.message} />

      <div>
        <label htmlFor="name" className={labelClass}>
          Nama lengkap
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="Nama lengkap Anda"
          className={inputClass}
        />
        <FieldError errors={state?.errors?.name} />
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="nama@email.com"
          className={inputClass}
        />
        <FieldError errors={state?.errors?.email} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="nim" className={labelClass}>
            NIM <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <input
            id="nim"
            name="nim"
            type="text"
            placeholder="Nomor induk mahasiswa"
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
            required
            placeholder="Contoh: 2020"
            className={inputClass}
          />
          <FieldError errors={state?.errors?.angkatan} />
        </div>
      </div>

      <div>
        <label htmlFor="jurusan" className={labelClass}>
          Jurusan / Program studi
        </label>
        <input
          id="jurusan"
          name="jurusan"
          type="text"
          required
          placeholder="Contoh: Pendidikan Teknik Bangunan"
          className={inputClass}
        />
        <FieldError errors={state?.errors?.jurusan} />
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>
          Kata sandi
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Minimal 8 karakter, kombinasi huruf dan angka"
          className={inputClass}
        />
        <FieldError errors={state?.errors?.password} />
      </div>

      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
        {pending ? "Mendaftarkan…" : "Buat akun alumni"}
      </button>

      <p className="text-center text-sm text-slate-600">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}