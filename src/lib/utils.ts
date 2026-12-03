export const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrator",
  PENGURUS: "Pengurus",
  ALUMNI: "Alumni",
};

export const EMPLOYMENT_STATUSES = [
  "Bekerja",
  "Wiraswasta",
  "Melanjutkan Studi",
  "Mencari Kerja",
  "Belum Bekerja",
] as const;

export const FIELD_MATCHES = [
  "Sangat Sesuai",
  "Sesuai",
  "Kurang Sesuai",
  "Tidak Sesuai",
] as const;

export const ANNOUNCEMENT_TYPES = [
  "Full-time",
  "Kontrak",
  "Magang",
  "Freelance",
] as const;

export const ANNOUNCEMENT_SOURCE_LABELS: Record<string, string> = {
  PENGURUS: "Pengurus",
  ANGGOTA: "Anggota",
};

export const SALARY_RANGES = [
  "< Rp3 juta",
  "Rp3 - 5 juta",
  "Rp5 - 10 juta",
  "Rp10 - 20 juta",
  "> Rp20 juta",
  "Tidak ingin menjawab",
] as const;

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export function formatDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export function formatDateInput(value: Date | string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(value));

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "00";

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get(
    "minute",
  )}`;
}

/**
 * Input `datetime-local` tidak membawa zona waktu. Aplikasi ini memakai WIB,
 * jadi nilai tanpa offset selalu ditafsirkan sebagai Asia/Jakarta agar tidak
 * bergeser ketika server berjalan di UTC.
 */
export function parseWibDateTime(value: string) {
  if (!value.trim()) return null;

  const hasOffset = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value);
  const withSeconds = value.length === 16 ? `${value}:00` : value;
  const normalized = hasOffset ? value : `${withSeconds}+07:00`;
  const date = new Date(normalized);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export function parsePage(value: string | undefined, totalPages: number) {
  const page = Number.parseInt(value ?? "1", 10);
  if (!Number.isFinite(page) || page < 1) return 1;
  return Math.min(page, Math.max(totalPages, 1));
}

export function excerpt(text: string, length = 160) {
  if (text.length <= length) return text;
  return `${text.slice(0, length).trimEnd()}…`;
}