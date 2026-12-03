import { z } from "zod";
import {
  ANNOUNCEMENT_TYPES,
  EMPLOYMENT_STATUSES,
  FIELD_MATCHES,
} from "@/lib/utils";

export type ActionState = {
  errors?: Record<string, string[]>;
  message?: string;
};

export function zodFieldErrors(error: z.ZodError) {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }

  return fieldErrors;
}

export function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function nullable(value: string | undefined | null) {
  return value && value.trim() ? value.trim() : null;
}

const CURRENT_YEAR = new Date().getFullYear();

const passwordSchema = z
  .string()
  .min(8, "Kata sandi minimal 8 karakter.")
  .max(72, "Kata sandi maksimal 72 karakter.")
  .regex(/[A-Za-z]/, "Kata sandi harus mengandung huruf.")
  .regex(/[0-9]/, "Kata sandi harus mengandung angka.");

const optionalInt = (min: number, max: number) =>
  z.preprocess(
    (value) => {
      if (value === "" || value === null || value === undefined) return undefined;
      const parsed = Number(value);
      return Number.isNaN(parsed) ? value : parsed;
    },
    z.number().int().min(min).max(max).optional(),
  );

const dateTimeString = z
  .string()
  .min(1, "Tanggal wajib diisi.")
  .refine((value) => !Number.isNaN(new Date(value).getTime()), {
    message: "Format tanggal tidak valid.",
  });

export const loginSchema = z.object({
  email: z.email("Email tidak valid."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(100, "Nama maksimal 100 karakter."),
  email: z.email("Email tidak valid."),
  password: passwordSchema,
  angkatan: z.coerce
    .number()
    .int()
    .min(1960, "Angkatan minimal 1960.")
    .max(CURRENT_YEAR + 1, "Angkatan tidak valid."),
  jurusan: z
    .string()
    .trim()
    .min(2, "Jurusan minimal 2 karakter.")
    .max(120, "Jurusan maksimal 120 karakter."),
  nim: z
    .string()
    .trim()
    .max(30, "NIM maksimal 30 karakter.")
    .optional(),
});

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(100, "Nama maksimal 100 karakter."),
  nim: z.string().trim().max(30, "NIM maksimal 30 karakter.").optional(),
  angkatan: z.coerce
    .number()
    .int()
    .min(1960, "Angkatan minimal 1960.")
    .max(CURRENT_YEAR + 1, "Angkatan tidak valid."),
  jurusan: z
    .string()
    .trim()
    .min(2, "Jurusan minimal 2 karakter.")
    .max(120, "Jurusan maksimal 120 karakter."),
  fakultas: z.string().trim().max(120).optional(),
  noHp: z.string().trim().max(30).optional(),
  alamat: z.string().trim().max(300).optional(),
  pekerjaan: z.string().trim().max(120).optional(),
  perusahaan: z.string().trim().max(120).optional(),
  jabatan: z.string().trim().max(120).optional(),
  linkedin: z.string().trim().max(500).optional(),
  bio: z.string().trim().max(2000).optional(),
  photoUrl: z.string().trim().max(500).optional(),
});

export const tracerStudySchema = z.object({
  graduationYear: optionalInt(1960, CURRENT_YEAR + 1),
  employmentStatus: z.enum([...EMPLOYMENT_STATUSES], {
    message: "Status pekerjaan wajib dipilih.",
  }),
  company: z.string().trim().max(150).optional(),
  position: z.string().trim().max(150).optional(),
  salaryRange: z.string().trim().max(100).optional(),
  waitMonths: optionalInt(0, 60),
  fieldMatch: z.enum([...FIELD_MATCHES]).or(z.literal("")).optional(),
  feedback: z.string().trim().max(2000).optional(),
});

export const newsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Judul minimal 5 karakter.")
    .max(200, "Judul maksimal 200 karakter."),
  excerpt: z
    .string()
    .trim()
    .min(10, "Ringkasan minimal 10 karakter.")
    .max(500, "Ringkasan maksimal 500 karakter."),
  content: z
    .string()
    .trim()
    .min(20, "Isi berita minimal 20 karakter.")
    .max(50000, "Isi berita terlalu panjang."),
  status: z.enum(["DRAFT", "PUBLISHED"], {
    message: "Status tidak valid.",
  }),
  coverImage: z.string().trim().max(500).optional(),
  publishedAt: z.string().optional(),
});

export const eventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, "Judul minimal 5 karakter.")
      .max(200, "Judul maksimal 200 karakter."),
    description: z
      .string()
      .trim()
      .min(20, "Deskripsi minimal 20 karakter.")
      .max(10000, "Deskripsi terlalu panjang."),
    location: z
      .string()
      .trim()
      .min(3, "Lokasi minimal 3 karakter.")
      .max(200, "Lokasi maksimal 200 karakter."),
    startAt: dateTimeString,
    endAt: z.string().optional(),
    quota: optionalInt(1, 100000),
    status: z.enum(["DRAFT", "PUBLISHED"], {
      message: "Status tidak valid.",
    }),
    coverImage: z.string().trim().max(500).optional(),
  })
  .refine(
    (data) =>
      !data.endAt ||
      data.endAt.trim() === "" ||
      new Date(data.endAt).getTime() >= new Date(data.startAt).getTime(),
    { message: "Waktu selesai harus setelah waktu mulai.", path: ["endAt"] },
  );

export const roleSchema = z.enum(["ADMIN", "PENGURUS", "ALUMNI"], {
  message: "Peran tidak valid.",
});

export const announcementSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Posisi minimal 3 karakter.")
    .max(150, "Posisi maksimal 150 karakter."),
  company: z
    .string()
    .trim()
    .min(2, "Nama perusahaan minimal 2 karakter.")
    .max(150, "Nama perusahaan maksimal 150 karakter."),
  location: z
    .string()
    .trim()
    .min(2, "Lokasi minimal 2 karakter.")
    .max(120, "Lokasi maksimal 120 karakter."),
  type: z.enum([...ANNOUNCEMENT_TYPES], {
    message: "Jenis lowongan tidak valid.",
  }),
  salary: z.string().trim().max(120).optional(),
  contact: z.email("Email kontak tidak valid.").max(200),
  description: z
    .string()
    .trim()
    .min(20, "Deskripsi minimal 20 karakter.")
    .max(10000, "Deskripsi terlalu panjang."),
});