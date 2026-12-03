# Ikatan Alumni Tekbang — Portal Alumni FPTI UPI

Aplikasi web komunitas **Ikatan Alumni Pendidikan Teknik Bangunan, Fakultas Pendidikan Teknologi dan Kejuruan (FPTI), Universitas Pendidikan Indonesia**. Aplikasi ini menggabungkan direktori alumni, berita, agenda kegiatan, lowongan kerja, halaman organisasi, dan tracer study dalam satu portal.

Dibangun dengan Next.js 16 (App Router), TypeScript, Tailwind CSS, Prisma, dan SQLite untuk pengembangan lokal.

## Fitur

### Publik

- Beranda dengan statistik komunitas, berita terbaru, agenda mendatang, dan lowongan terbaru.
- Direktori alumni dengan pencarian, filter angkatan dan jurusan, serta badge verifikasi pengurus.
- Profil alumni publik; kontak hanya terlihat oleh pengguna yang sudah masuk.
- Berita dan agenda kegiatan.
- Agenda dengan kuota peserta dan RSVP untuk pengguna yang masuk.
- Pengumuman & lowongan dari pengurus maupun anggota. Email kontak hanya ditampilkan kepada pengguna yang sudah masuk.
- Halaman Tentang: selayang pandang, visi, misi, nilai, sejarah, AD/ART, dan susunan pengurus.

### Alumni

- Registrasi, login, dan sesi aman.
- Portal alumni: kelengkapan profil, status verifikasi, dan ringkasan tracer study.
- Edit profil, pendidikan, karier, tautan, dan visibilitas direktori.
- Unggah foto profil dengan kompresi di browser (potong persegi, JPEG maksimal 512×512), disimpan di server.
- Pasang, edit, dan hapus lowongan milik sendiri.
- Isi dan perbarui tracer study kapan saja.

### Pengurus / Admin

- Dasbor ringkasan data.
- Kelola alumni: pencarian, filter visibilitas dan verifikasi, verifikasi/unverifikasi, publikasi profil, hapus akun.
- CRUD berita dengan status draf/terbit.
- CRUD agenda dengan kuota peserta dan jumlah RSVP pada tabel admin.
- Moderasi seluruh lowongan dari pengurus dan anggota.
- Laporan agregat tracer study.
- Khusus Administrator: kelola peran pengguna (Admin, Pengurus, Alumni).

### Keamanan dan konsistensi data

- Kata sandi di-hash dengan bcrypt.
- Sesi JWT HttpOnly bertanda tangan (`jose`).
- Pemeriksaan otorisasi pada setiap server action dan halaman dasbor.
- Route guard untuk `/portal` dan `/admin`.
- Validasi input dengan Zod di sisi server.
- Waktu pada formulir berita dan agenda diperlakukan sebagai **WIB (Asia/Jakarta)** agar tidak bergeser saat server berjalan di UTC.
- Slug lowongan dibuat unik secara otomatis.

## Akun demo

Tersedia setelah `npm run db:seed`. Semua akun memakai kata sandi **`Alumni123!`**.

| Peran | Email |
| --- | --- |
| Administrator (sekaligus pengurus) | `pengurus@tekbang.test` |
| Alumni | `andi@tekbang.test` |
| Alumni | `siti@tekbang.test` |
| Alumni | `rizky@tekbang.test` |
| Alumni | `nadia@tekbang.test` |
| Alumni | `fajar@tekbang.test` |

> Seed hanya untuk pengembangan. Jangan menjalankan seed di produksi dan ganti seluruh kata sandi demo sebelum aplikasi dipakai publik. Untuk seed di server produksi, set `SEED_PASSWORD` agar kata sandi tidak memakai nilai default:

## Menjalankan di lokal

Prasyarat: Node.js 20+ dan npm.

```bash
npm install
cp .env.example .env
# Sesuaikan DATABASE_URL dan SESSION_SECRET di .env
npx prisma migrate dev
npm run db:seed
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Untuk membuat `SESSION_SECRET` acak:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Skrip npm

| Skrip | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Build produksi |
| `npm start` | Menjalankan hasil build |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Membuat/menerapkan migrasi Prisma |
| `npm run db:seed` | Mengisi data contoh |
| `npm run db:studio` | Membuka Prisma Studio |

## Struktur proyek

```
prisma/
  schema.prisma        Skema database
  seed.ts              Data contoh Tekbang
  migrations/          Riwayat migrasi
src/
  app/
    page.tsx           Beranda publik
    alumni/            Direktori & profil publik
    berita/            Berita publik
    agenda/            Agenda publik + RSVP
    lowongan/          Pengumuman & lowongan publik
    tentang/           Tentang, AD/ART, pengurus
    login/ register/   Autentikasi
    portal/            Area alumni (profil, lowongan saya, tracer study)
    admin/             Area pengurus & admin
    api/uploads/       Unggah foto profil
    api/avatars/       Penyajian foto profil dari disk
  components/          Komponen UI dan form
  content/             Konten statis organisasi
  lib/
    actions/           Server actions (auth, portal, admin, lowongan, RSVP)
    dal.ts             Data access layer & otorisasi
    prisma.ts          Prisma client singleton
    session.ts         Manajemen cookie sesi
    session-core.ts    Enkripsi/verifikasi JWT
    validation.ts      Skema validasi Zod
    utils.ts           Format tanggal/WIB, slug, label
  proxy.ts             Route guard (pengganti middleware di Next.js 16)
storage/avatars/       Foto profil unggahan (tidak masuk git)
```

## Foto profil dan penyimpanan berkas

- Browser memotong foto menjadi persegi dan mengompresnya menjadi JPEG 512×512 (kualitas 0,7) sebelum dikirim.
- `POST /api/uploads/avatar` memvalidasi sesi, format data URL JPEG, signature file, dan ukuran maksimal **900 KB**.
- Berkas disimpan sebagai `storage/avatars/<uuid>.jpg` dan disajikan melalui `GET /api/avatars/[file]`.
- Folder `storage/avatars` harus dapat ditulis oleh proses aplikasi dan **harus persisten** di produksi. Untuk deployment dengan beberapa instance atau platform serverless, gunakan object storage.
- Sertakan `storage/avatars` dalam strategi backup bila foto profil penting.

## Deploy ke VPS / cloud

Rekomendasi: VPS Ubuntu, PostgreSQL, Nginx, PM2, dan HTTPS.

### 1. Siapkan server

```bash
sudo apt update
sudo apt install -y nginx postgresql
# Install Node.js 20 LTS, lalu:
sudo npm install -g pm2
```

Buat database PostgreSQL:

```bash
sudo -u postgres psql
CREATE USER alumni WITH PASSWORD 'ganti-password-kuat';
CREATE DATABASE alumni OWNER alumni;
\q
```

### 2. Siapkan aplikasi

Salin proyek ke server (gunakan `git clone` bila repositori tersedia, atau `rsync`/`scp`):

```bash
cd /var/www
# git clone <repo-anda> alumni-system  (atau salin folder proyek)
cd alumni-system
npm ci
cp .env.example .env
mkdir -p storage/avatars
```

Isi `.env` produksi:

```env
DATABASE_URL="postgresql://alumni:ganti-password-kuat@localhost:5432/alumni?schema=public"
SESSION_SECRET="hasil-random-32-byte-base64"
NODE_ENV=production
```

Ubah provider Prisma di `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Migrasi SQLite yang sudah ada tidak kompatibel dengan PostgreSQL. Untuk instalasi baru di produksi:

```bash
npx prisma db push
```

Alternatif yang lebih rapi: siapkan PostgreSQL di lokal, ubah provider, buat migrasi PostgreSQL dengan `npx prisma migrate dev --name init`, simpan foldernya, lalu di server jalankan `npx prisma migrate deploy`.

> Jangan menjalankan `npm run db:seed` di produksi kecuali memang ingin memuat data demo. Buat akun administrator melalui seed khusus atau prosedur internal.

### 3. Build dan jalankan

```bash
npm run build
pm2 start npm --name alumni -- start
pm2 save
pm2 startup
```

Pastikan direktori `storage/avatars` dimiliki pengguna yang menjalankan PM2 dan tidak terhapus saat deploy berikutnya.

### 4. Nginx reverse proxy

`/etc/nginx/sites-available/alumni`:

```nginx
server {
    listen 80;
    server_name alumni.example.ac.id;

    client_max_body_size 2m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Aktifkan dan pasang HTTPS:

```bash
sudo ln -s /etc/nginx/sites-available/alumni /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d alumni.example.ac.id
```

Cookie sesi otomatis memakai atribut `Secure` ketika `NODE_ENV=production`, jadi HTTPS wajib digunakan.

### 5. Checklist keamanan produksi

- Jangan jalankan seed demo di produksi dan ganti seluruh kata sandi akun demo.
- Gunakan `SESSION_SECRET` acak yang panjang dan rahasia.
- Batasi akses database dan aktifkan firewall (`ufw`).
- Tambahkan rate limiting di Nginx untuk endpoint login, registrasi, dan unggah foto.
- Backup database secara berkala (`pg_dump`) serta folder `storage/avatars`.
- Batasi ukuran unggahan di Nginx (`client_max_body_size`) sesuai kebutuhan.
- Pertimbangkan object storage untuk foto profil bila aplikasi berjalan di lebih dari satu instance.
- Pantau log aplikasi melalui `pm2 logs alumni`.

## Catatan pengembangan

- Aplikasi ini menonaktifkan `cacheComponents` agar halaman yang membaca sesi dapat dirender dinamis tanpa boundary `Suspense` tambahan. Untuk traffic tinggi, pertimbangkan caching konten publik dengan `use cache` dan `cacheTag`.
- Untuk mengubah provider database, perbarui `prisma/schema.prisma`, lalu generate ulang Prisma client.
- Semua form menggunakan server actions dengan validasi Zod di sisi server.
- Identitas visual memakai oranye `#F47B20`, hover `#D94B1A`, hero merah `#BD3C2C`, dan font Urbanist.