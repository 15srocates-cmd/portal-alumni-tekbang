import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/dal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 900 * 1024;
const DATA_URL_PATTERN = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/;

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Anda harus masuk untuk mengunggah foto." },
      { status: 401 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  const dataUrl =
    payload && typeof payload === "object" && "dataUrl" in payload
      ? String((payload as { dataUrl: unknown }).dataUrl ?? "")
      : "";

  const match = DATA_URL_PATTERN.exec(dataUrl);
  if (!match) {
    return NextResponse.json(
      { error: "Format gambar harus JPEG hasil kompresi." },
      { status: 400 },
    );
  }

  // Batasi panjang data URL sebelum base64 didekode agar tidak memakan memori.
  if (dataUrl.length > 1_200_000) {
    return NextResponse.json(
      { error: "Ukuran foto maksimal 900 KB setelah dikompresi." },
      { status: 413 },
    );
  }

  let buffer: Buffer;
  try {
    buffer = Buffer.from(match[1], "base64");
  } catch {
    return NextResponse.json({ error: "Gambar gagal dibaca." }, { status: 400 });
  }

  if (buffer.byteLength === 0 || buffer.byteLength > MAX_BYTES) {
    return NextResponse.json(
      { error: "Ukuran foto maksimal 900 KB setelah dikompresi." },
      { status: 413 },
    );
  }

  // Validasi signature JPEG agar file yang disimpan benar-benar gambar.
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) {
    return NextResponse.json(
      { error: "File bukan gambar JPEG yang valid." },
      { status: 400 },
    );
  }

  const fileName = `${randomUUID()}.jpg`;
  const directory = path.join(process.cwd(), "storage", "avatars");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, fileName), buffer);

  return NextResponse.json({ url: `/api/avatars/${fileName}` });
}