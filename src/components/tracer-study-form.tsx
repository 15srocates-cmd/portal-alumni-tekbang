"use client";

import { useActionState } from "react";
import { saveTracerStudyAction } from "@/lib/actions/portal";
import type { ActionState } from "@/lib/validation";
import { FieldError, FormAlert } from "@/components/form-feedback";
import {
  EMPLOYMENT_STATUSES,
  FIELD_MATCHES,
  SALARY_RANGES,
} from "@/lib/utils";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  textareaClass,
} from "@/lib/ui";

type TracerDefaults = {
  graduationYear: number | null;
  employmentStatus: string | null;
  company: string | null;
  position: string | null;
  salaryRange: string | null;
  waitMonths: number | null;
  fieldMatch: string | null;
  feedback: string | null;
} | null;

const CURRENT_YEAR = new Date().getFullYear();

export function TracerStudyForm({ defaults }: { defaults: TracerDefaults }) {
  const [state, action, pending] = useActionState<
    ActionState | undefined,
    FormData
  >(saveTracerStudyAction, undefined);

  return (
    <form action={action} className="space-y-6">
      <FormAlert message={state?.message} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="graduationYear" className={labelClass}>
            Tahun lulus
          </label>
          <input
            id="graduationYear"
            name="graduationYear"
            type="number"
            min={1960}
            max={CURRENT_YEAR + 1}
            defaultValue={defaults?.graduationYear ?? ""}
            placeholder="Contoh: 2022"
            className={inputClass}
          />
          <FieldError errors={state?.errors?.graduationYear} />
        </div>

        <div>
          <label htmlFor="employmentStatus" className={labelClass}>
            Status saat ini <span className="text-red-500">*</span>
          </label>
          <select
            id="employmentStatus"
            name="employmentStatus"
            required
            defaultValue={defaults?.employmentStatus ?? ""}
            className={inputClass}
          >
            <option value="" disabled>
              Pilih status
            </option>
            {EMPLOYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <FieldError errors={state?.errors?.employmentStatus} />
        </div>

        <div>
          <label htmlFor="company" className={labelClass}>
            Perusahaan / instansi
          </label>
          <input
            id="company"
            name="company"
            defaultValue={defaults?.company ?? ""}
            className={inputClass}
          />
          <FieldError errors={state?.errors?.company} />
        </div>

        <div>
          <label htmlFor="position" className={labelClass}>
            Jabatan / posisi
          </label>
          <input
            id="position"
            name="position"
            defaultValue={defaults?.position ?? ""}
            className={inputClass}
          />
          <FieldError errors={state?.errors?.position} />
        </div>

        <div>
          <label htmlFor="salaryRange" className={labelClass}>
            Rentang penghasilan
          </label>
          <select
            id="salaryRange"
            name="salaryRange"
            defaultValue={defaults?.salaryRange ?? ""}
            className={inputClass}
          >
            <option value="">Tidak diisi</option>
            {SALARY_RANGES.map((range) => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </select>
          <FieldError errors={state?.errors?.salaryRange} />
        </div>

        <div>
          <label htmlFor="waitMonths" className={labelClass}>
            Waktu tunggu kerja (bulan)
          </label>
          <input
            id="waitMonths"
            name="waitMonths"
            type="number"
            min={0}
            max={60}
            defaultValue={defaults?.waitMonths ?? ""}
            placeholder="Contoh: 6"
            className={inputClass}
          />
          <FieldError errors={state?.errors?.waitMonths} />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="fieldMatch" className={labelClass}>
            Kesesuaian bidang kerja dengan jurusan
          </label>
          <select
            id="fieldMatch"
            name="fieldMatch"
            defaultValue={defaults?.fieldMatch ?? ""}
            className={inputClass}
          >
            <option value="">Tidak diisi</option>
            {FIELD_MATCHES.map((match) => (
              <option key={match} value={match}>
                {match}
              </option>
            ))}
          </select>
          <FieldError errors={state?.errors?.fieldMatch} />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="feedback" className={labelClass}>
            Masukan untuk almamater
          </label>
          <textarea
            id="feedback"
            name="feedback"
            rows={4}
            defaultValue={defaults?.feedback ?? ""}
            placeholder="Saran, masukan, atau pengalaman yang ingin dibagikan."
            className={textareaClass}
          />
          <FieldError errors={state?.errors?.feedback} />
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Menyimpan…" : "Simpan tracer study"}
        </button>
      </div>
    </form>
  );
}