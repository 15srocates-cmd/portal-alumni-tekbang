"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/lib/actions/auth";
import type { ActionState } from "@/lib/validation";
import { FieldError, FormAlert } from "@/components/form-feedback";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/lib/ui";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<ActionState | undefined, FormData>(
    loginAction,
    undefined,
  );

  return (
    <form action={action} className="space-y-5">
      <FormAlert message={state?.message} />

      <input type="hidden" name="next" value={next ?? ""} />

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

      <div>
        <label htmlFor="password" className={labelClass}>
          Kata sandi
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          className={inputClass}
        />
        <FieldError errors={state?.errors?.password} />
      </div>

      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
        {pending ? "Memproses…" : "Masuk"}
      </button>

      <p className="text-center text-sm text-slate-600">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-brand-700 hover:underline">
          Daftar sebagai alumni
        </Link>
      </p>
    </form>
  );
}