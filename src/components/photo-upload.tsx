"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { initials } from "@/lib/utils";

type PhotoUploadProps = {
  name: string;
  initialUrl: string | null;
  fallbackName: string;
};

const MAX_DATA_URL_LENGTH = 1_200_000;

export function PhotoUpload({ name, initialUrl, fallbackName }: PhotoUploadProps) {
  const [photoUrl, setPhotoUrl] = useState(initialUrl ?? "");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function resetInput() {
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleFile(file: File) {
    setError("");
    setStatus("");

    if (!file.type.startsWith("image/")) {
      setError("Pilih file gambar.");
      return;
    }

    setUploading(true);

    try {
      const dataUrl = await compressImage(file);

      if (dataUrl.length > MAX_DATA_URL_LENGTH) {
        throw new Error("Foto terlalu besar setelah dikompresi. Coba gambar lain.");
      }

      setStatus("Mengunggah foto…");

      const response = await fetch("/api/uploads/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };

      if (!response.ok || !result.url) {
        throw new Error(result.error ?? "Foto gagal diunggah.");
      }

      setPhotoUrl(result.url);
      setStatus("Foto siap. Klik Simpan profil untuk menyimpan perubahan.");
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Foto gagal diproses.",
      );
      resetInput();
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={photoUrl} />

      <div className="flex flex-wrap items-center gap-5">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt="Foto profil"
            className="h-24 w-24 rounded-full object-cover ring-4 ring-brand-100"
          />
        ) : (
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-800 ring-4 ring-brand-50">
            {initials(fallbackName)}
          </span>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading ? "Memproses…" : "Ganti foto"}
            </button>
            {photoUrl && (
              <button
                type="button"
                onClick={() => {
                  setPhotoUrl("");
                  setStatus("Foto dihapus. Klik Simpan profil untuk menyimpan.");
                  setError("");
                }}
                disabled={uploading}
                className="rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Hapus foto
              </button>
            )}
          </div>

          <p className="text-xs text-slate-500">
            Foto dipotong persegi, dikompresi ke maksimal 512×512 JPEG, lalu
            disimpan di server. Maksimal 900 KB.
          </p>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />

          {status && <p className="text-xs font-medium text-emerald-700">{status}</p>}
          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}

async function compressImage(file: File) {
  const source = await readFileAsDataUrl(file);

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error("Format gambar tidak didukung."));
    element.src = source;
  });

  const side = Math.min(image.width, image.height);
  const size = Math.min(512, side);

  if (!Number.isFinite(size) || size <= 0) {
    throw new Error("Ukuran gambar tidak valid.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Browser tidak mendukung pemrosesan gambar.");

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size, size);
  context.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size,
  );

  return canvas.toDataURL("image/jpeg", 0.7);
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Gambar gagal dibaca."));
    reader.readAsDataURL(file);
  });
}