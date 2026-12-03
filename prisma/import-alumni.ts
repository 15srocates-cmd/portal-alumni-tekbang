import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/1210i8LQhgnCFyYnDETgdXOTZExd-IGTrKwBAYb9cBe0/export?format=csv&gid=11842061";

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\r" && next === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
        i++;
      } else if (ch === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function clean(val?: string): string | null {
  if (!val) return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed === "-" || trimmed === "—") return null;
  return trimmed;
}

function parseAngkatan(val?: string): number {
  const match = (val ?? "").match(/\d{4}/);
  if (match) {
    const year = Number(match[0]);
    if (year >= 1960 && year <= 2035) return year;
  }
  return 2000;
}

async function main() {
  console.log("Mengunduh CSV dari Google Sheets...");
  const res = await fetch(SHEET_CSV_URL);
  if (!res.ok) {
    throw new Error(`Gagal mengunduh CSV: ${res.status} ${res.statusText}`);
  }
  const csvText = await res.text();
  const rows = parseCsv(csvText);
  if (rows.length < 2) {
    console.log("CSV kosong.");
    return;
  }

  console.log(`Total baris data (tanpa header): ${rows.length - 1}`);

  let created = 0;
  let updated = 0;
  let skipped = 0;
  const seenNims = new Set<string>();

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const angkatan = parseAngkatan(r[0]);
    const rawNim = clean(r[1]);
    const nama = clean(r[2]);
    if (!nama) {
      skipped++;
      continue;
    }

    const domisili = clean(r[3]);
    const bidangKerja = clean(r[4]);
    const pendidikanTerakhir = clean(r[5]);
    const pekerjaanSekarang = clean(r[6]);
    const pengalamanProyek = clean(r[7]);
    const pengalamanMengajar = clean(r[8]);
    const ska = clean(r[9]);
    const penguasaanSoftware = clean(r[10]);
    const keterangan = clean(r[11]);
    const portfolioUrl = clean(r[12]);

    // Normalisasi NIM agar unik
    let nim: string | null = rawNim ? rawNim.replace(/\s+/g, "") : null;
    if (nim && seenNims.has(nim)) {
      nim = null; // Hindari bentrok duplikat NIM di sheet
    }
    if (nim) seenNims.add(nim);

    const placeholderEmail = nim
      ? `nim_${nim.toLowerCase()}@unclaimed.tekbang.local`
      : `row_${i}_${angkatan}@unclaimed.tekbang.local`;

    const profileData = {
      nim,
      angkatan,
      jurusan: "Pendidikan Teknik Bangunan",
      fakultas: "FPTI UPI",
      alamat: domisili,
      pekerjaan: pekerjaanSekarang,
      bidangKerja,
      pendidikanTerakhir,
      pengalamanProyek,
      pengalamanMengajar,
      ska,
      penguasaanSoftware,
      keterangan,
      portfolioUrl,
      isPublic: true,
      claimed: false,
      verified: true,
    };

    try {
      const existingProfile = nim
        ? await prisma.alumniProfile.findUnique({ where: { nim } })
        : null;

      if (existingProfile) {
        if (!existingProfile.claimed) {
          await prisma.alumniProfile.update({
            where: { id: existingProfile.id },
            data: profileData,
          });
          updated++;
        } else {
          skipped++;
        }
        continue;
      }

      const existingUser = await prisma.user.findUnique({
        where: { email: placeholderEmail },
      });
      if (existingUser) {
        skipped++;
        continue;
      }

      await prisma.user.create({
        data: {
          name: nama,
          email: placeholderEmail,
          passwordHash: "UNCLAIMED",
          role: "ALUMNI",
          profile: {
            create: profileData,
          },
        },
      });
      created++;
    } catch {
      skipped++;
    }

    if ((created + updated) % 250 === 0 && created + updated > 0) {
      console.log(`Progress: ${created} baru, ${updated} diperbarui, ${skipped} dilewati...`);
    }
  }

  console.log(`SELESAI! Baru: ${created}, Diperbarui: ${updated}, Dilewati: ${skipped}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
