"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { registerAction } from "@/lib/actions/auth";
import type { ActionState } from "@/lib/validation";
import { FieldError, FormAlert } from "@/components/form-feedback";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

const CURRENT_YEAR = new Date().getFullYear();

type LookupStatus =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "found"; name: string; angkatan: number; domisili?: string | null }
  | { kind: "claimed" }
  | { kind: "not_found" };

export function RegisterForm() {
  const [state, action, pending] = useActionState<
    ActionState | undefined,
    FormData
  >(registerAction, undefined);

  const [nim, setNim] = useState("");
  const [name, setName] = useState("");
  const [angkatan, setAngkatan] = useState("");
  const [jurusan, setJurusan] = useState("Pendidikan Teknik Bangunan");
  const [lookup, setLookup] = useState<LookupStatus>({ kind: "idle" });

  async function handleCheckNim() {
    const trimmed = nim.trim();
    if (trimmed.length < 3) return;
    setLookup({ kind: "loading" });
    try {
      const res = await fetch(
        `/api/alumni/lookup?nim=${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();
      if (!data.found) {
        setLookup({ kind: "not_found" });
      } else if (data.alreadyClaimed) {
        setLookup({ kind: "claimed" });
      } else {
        setName(data.name || "");
        setAngkatan(String(data.angkatan || ""));
        setJurusan(data.jurusan || "Pendidikan Teknik Bangunan");
        setLookup({
          kind: "found",
          name: data.name,
          angkatan: data.angkatan,
          domisili: data.domisili,
        });
      }
    } catch {
      setLookup({ kind: "idle" });
    }
  }

  return (
    <form action={action} className="space-y-5">
      <FormAlert message={state?.message} />

      <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-4">
        <label htmlFor="nim" className={labelClass}>
          Cek NIM (Klaim Data Alumni)
        </label>
        <p className="mt-0.5 text-xs text-slate-600">
          Sudah terdata di database alumni? Masukkan NIM lalu klik{" "}
          <strong>Cek NIM</strong> agar data lama Anda otomatis terisi.
        </p>
        <div className="mt-2.5 flex gap-2">
          <input
            id="nim"
            name="nim"
            type="text"
            value={nim}
            onChange={(e) => setNim(e.target.value)}
            placeholder="Contoh: 1305725"
            className={inputClass}
          />
          <button
            type="button"
            onClick={handleCheckNim}
            disabled={lookup.kind === "loading" || nim.trim().length < 3}
            className="shrink-0 rounded-xl border border-brand-300 bg-white px-4 text-sm font-semibold text-brand-700 transition hover:bg-brand-100 disabled:opacity-50"
          >
            {lookup.kind === "loading" ? "Mencari…" : "Cek NIM"}
          </button>
        </div>
        <FieldError errors={state?.errors?.nim} />

        {lookup.kind === "found" && (
          <p className="mt-2.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            Data ditemukan: <strong>{lookup.name}</strong> (Angkatan{" "}
            {lookup.angkatan}
            {lookup.domisili ? ` · ${lookup.domisili}` : ""}). Cukup isi Email
            &amp; Kata Sandi untuk mengaktifkan akun dan melengkapi profil Anda.
          </p>
        )}
        {lookup.kind === "claimed" && (
          <p className="mt-2.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
            NIM ini sudah diklaim. Silakan{" "}
            <Link href="/login" className="underline">
              masuk ke akun Anda
            </Link>
            .
          </p>
        )}
        {lookup.kind === "not_found" && (
          <p className="mt-2.5 text-xs text-slate-600">
            NIM belum ada di data impor. Silakan lanjutkan pendaftaran baru di
            bawah.
          </p>
        )}
      </div>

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
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama lengkap Anda"
          className={inputClass}
        />
        <FieldError errors={state?.errors?.name} />
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>
          Email aktif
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
            value={angkatan}
            onChange={(e) => setAngkatan(e.target.value)}
            placeholder="Contoh: 2013"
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
            type="text"
            required
            value={jurusan}
            onChange={(e) => setJurusan(e.target.value)}
            placeholder="Pendidikan Teknik Bangunan"
            className={inputClass}
          />
          <FieldError errors={state?.errors?.jurusan} />
        </div>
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

      <button
        type="submit"
        disabled={pending}
        className={`${primaryButtonClass} w-full`}
      >
        {pending
          ? "Memproses…"
          : lookup.kind === "found"
            ? "Klaim & Aktifkan Akun"
            : "Buat akun alumni"}
      </button>

      <p className="text-center text-sm text-slate-600">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-semibold text-brand-700 hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
