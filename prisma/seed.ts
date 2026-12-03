import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_PASSWORD = process.env.SEED_PASSWORD?.trim() || "Alumni123!";

if (
  process.env.NODE_ENV === "production" &&
  !process.env.SEED_PASSWORD?.trim()
) {
  throw new Error(
    "SEED_PASSWORD wajib diatur saat menjalankan seed di produksi.",
  );
}

type PersonSeed = {
  name: string;
  email: string;
  role: "ADMIN" | "PENGURUS" | "ALUMNI";
  angkatan: number;
  nim: string;
  noHp: string;
  alamat: string;
  pekerjaan: string;
  perusahaan: string;
  jabatan: string;
  linkedin: string;
  bio: string;
  verified: boolean;
  tracer: {
    graduationYear: number;
    employmentStatus: string;
    company: string | null;
    position: string | null;
    salaryRange: string | null;
    waitMonths: number | null;
    fieldMatch: string | null;
    feedback: string | null;
  };
};

const JURUSAN = "Pendidikan Teknik Bangunan";
const FAKULTAS = "Fakultas Pendidikan Teknologi dan Kejuruan (FPTI)";

const people: PersonSeed[] = [
  {
    name: "Dr. Ir. H. Suparman, MT",
    email: "pengurus@tekbang.test",
    role: "ADMIN",
    angkatan: 2005,
    nim: "2005010101",
    noHp: "081234567801",
    alamat: "Bandung",
    pekerjaan: "Dosen & Konsultan Perencanaan",
    perusahaan: "Universitas Pendidikan Indonesia",
    jabatan: "Dosen Program Studi Tekbang",
    linkedin: "https://www.linkedin.com/in/suparman-tekbang",
    bio: "Dosen Pendidikan Teknik Bangunan dan konsultan perencanaan wilayah. Aktif mengelola Ikatan Alumni Tekbang bersama pengurus lain.",
    verified: true,
    tracer: {
      graduationYear: 2009,
      employmentStatus: "Bekerja",
      company: "Universitas Pendidikan Indonesia",
      position: "Dosen",
      salaryRange: "Rp10 - 20 juta",
      waitMonths: 0,
      fieldMatch: "Sangat Sesuai",
      feedback: "Kolaborasi alumni dengan program studi perlu terus diperkuat.",
    },
  },
  {
    name: "Andi Pratama",
    email: "andi@tekbang.test",
    role: "ALUMNI",
    angkatan: 2015,
    nim: "2015010101",
    noHp: "081234567802",
    alamat: "Jakarta",
    pekerjaan: "Arsitek",
    perusahaan: "PT Ruang Karya",
    jabatan: "Arsitek",
    linkedin: "https://www.linkedin.com/in/andi-pratama",
    bio: "Arsitek yang berfokus pada perumahan dan ruang kerja. Tertarik pada portofolio desain dan mentoring alumni muda.",
    verified: true,
    tracer: {
      graduationYear: 2019,
      employmentStatus: "Bekerja",
      company: "PT Ruang Karya",
      position: "Arsitek",
      salaryRange: "Rp10 - 20 juta",
      waitMonths: 3,
      fieldMatch: "Sangat Sesuai",
      feedback: "Perbanyak studio desain dan kerja sama proyek dengan praktisi.",
    },
  },
  {
    name: "Siti Nurhaliza",
    email: "siti@tekbang.test",
    role: "ALUMNI",
    angkatan: 2012,
    nim: "2012010101",
    noHp: "081234567803",
    alamat: "Surabaya",
    pekerjaan: "Site Engineer",
    perusahaan: "PT Bangun Nusantara",
    jabatan: "Site Engineer",
    linkedin: "https://www.linkedin.com/in/siti-nurhaliza",
    bio: "Site engineer pada proyek infrastruktur. Aktif berbagi pengalaman tentang manajemen lapangan dan QA/QC.",
    verified: true,
    tracer: {
      graduationYear: 2016,
      employmentStatus: "Bekerja",
      company: "PT Bangun Nusantara",
      position: "Site Engineer",
      salaryRange: "Rp5 - 10 juta",
      waitMonths: 4,
      fieldMatch: "Sangat Sesuai",
      feedback: "Materi manajemen proyek sangat relevan dengan pekerjaan lapangan.",
    },
  },
  {
    name: "Rizky Mahendra",
    email: "rizky@tekbang.test",
    role: "ALUMNI",
    angkatan: 2018,
    nim: "2018010101",
    noHp: "081234567804",
    alamat: "Bandung",
    pekerjaan: "Freelance Desainer Interior",
    perusahaan: "Studio Ruang",
    jabatan: "Desainer Interior",
    linkedin: "https://www.linkedin.com/in/rizky-mahendra",
    bio: "Desainer interior freelance yang mengerjakan proyek renovasi ruang kerja dan UMKM. Senang berbagi soal portofolio visual.",
    verified: true,
    tracer: {
      graduationYear: 2022,
      employmentStatus: "Wiraswasta",
      company: "Studio Ruang",
      position: "Desainer Interior",
      salaryRange: "Rp5 - 10 juta",
      waitMonths: 2,
      fieldMatch: "Sesuai",
      feedback: "Tambahkan praktik penyusunan portofolio dan komunikasi klien.",
    },
  },
  {
    name: "Nadia Putri",
    email: "nadia@tekbang.test",
    role: "ALUMNI",
    angkatan: 2020,
    nim: "2020010101",
    noHp: "081234567805",
    alamat: "Yogyakarta",
    pekerjaan: "Associate Urban Planner",
    perusahaan: "Studio Perencanaan Kota",
    jabatan: "Associate Urban Planner",
    linkedin: "https://www.linkedin.com/in/nadia-putri",
    bio: "Perencana kota yang tertarik pada pengolahan data spasial dan GIS. Saat ini sedang menunggu verifikasi keanggotaan.",
    verified: false,
    tracer: {
      graduationYear: 2024,
      employmentStatus: "Bekerja",
      company: "Studio Perencanaan Kota",
      position: "Associate Urban Planner",
      salaryRange: "Rp5 - 10 juta",
      waitMonths: 5,
      fieldMatch: "Sesuai",
      feedback: "Perlu lebih banyak latihan GIS terapan sejak masa kuliah.",
    },
  },
  {
    name: "Fajar Ramadhan",
    email: "fajar@tekbang.test",
    role: "ALUMNI",
    angkatan: 2009,
    nim: "2009010101",
    noHp: "081234567806",
    alamat: "Tangerang",
    pekerjaan: "Project Manager",
    perusahaan: "PT Adhi Tekbang",
    jabatan: "Project Manager",
    linkedin: "https://www.linkedin.com/in/fajar-ramadhan",
    bio: "Project manager konstruksi gedung dengan pengalaman manajemen kontrak dan keselamatan kerja.",
    verified: true,
    tracer: {
      graduationYear: 2013,
      employmentStatus: "Bekerja",
      company: "PT Adhi Tekbang",
      position: "Project Manager",
      salaryRange: "> Rp20 juta",
      waitMonths: 2,
      fieldMatch: "Sangat Sesuai",
      feedback: "Kurikulum keselamatan kerja perlu diperkuat dengan studi kasus.",
    },
  },
];

const newsSeeds = [
  {
    title: "Pendaftaran Anggota Baru Ikatan Alumni Tekbang Dibuka",
    slug: "pendaftaran-anggota-baru-ikatan-alumni-tekbang",
    authorEmail: "pengurus@tekbang.test",
    publishedAt: new Date("2026-11-20T09:00:00+07:00"),
    status: "PUBLISHED",
    excerpt:
      "Pendaftaran terbuka tanpa biaya bagi lulusan dan mahasiswa tingkat akhir Tekbang.",
    content: `Ikatan Alumni Pendidikan Teknik Bangunan UPI Bandung membuka pendaftaran anggota baru bagi seluruh lulusan, mahasiswa tingkat akhir, dan tenaga pengajar Tekbang.

Kepesertaan terbuka tanpa biaya pendaftaran. Setiap anggota mendapatkan akses direktori alumni, informasi lowongan dan proyek, serta undangan kegiatan komunitas.

Cara mendaftar: buat akun dengan email aktif, lengkapi profil pada halaman Profil Saya, lalu tunggu verifikasi dari pengurus. Status verifikasi akan tampil pada beranda.`,
  },
  {
    title: "Gelar Reuni Akbar 2026: Menyatukan Generasi Tekbang",
    slug: "gelar-reuni-akbar-2026-menyatukan-generasi-tekbang",
    authorEmail: "pengurus@tekbang.test",
    publishedAt: new Date("2026-11-15T10:30:00+07:00"),
    status: "PUBLISHED",
    excerpt:
      "Reuni akbar diselenggarakan 12 Desember 2026 di Aula Utama FTB UPI Bandung.",
    content: `Reuni Akbar 2026 rencananya diselenggarakan pada 12 Desember 2026 di Aula Utama FTB UPI Bandung. Kegiatan ini menjadi titik temu alumni dari berbagai angkatan.

Rangkaian acara meliputi sambutan ketua, sesi berbagi karier, pameran karya alumni, serta makan siang bersama. Panitia juga menyiapkan sesi dokumentasi angkatan.

Alumni yang berminat dapat mendaftar melalui menu Agenda. Kuota terbatas, sehingga disarankan untuk melakukan RSVP lebih awal.`,
  },
  {
    title: "Program Mentoring Karier untuk Alumni Muda",
    slug: "program-mentoring-karier-untuk-alumni-muda",
    authorEmail: "pengurus@tekbang.test",
    publishedAt: new Date("2026-11-05T08:00:00+07:00"),
    status: "PUBLISHED",
    excerpt:
      "Pendampingan dua bulan untuk portofolio, wawancara, dan konsultasi jalur karier.",
    content: `Ikatan Alumni meluncurkan program mentoring karier yang memasangkan alumni muda dengan praktisi di bidang arsitektur, konstruksi, dan perencanaan wilayah.

Setiap peserta akan mendapatkan pendampingan selama dua bulan, meliputi penyusunan portofolio, simulasi wawancara, dan konsultasi jalur karier.

Pendaftaran dibuka melalui formulir yang akan dibagikan pada kanal resmi komunitas. Peserta terpilih akan dihubungi oleh panitia.`,
  },
];

const eventSeeds = [
  {
    title: "Reuni Akbar Alumni Tekbang 2026",
    slug: "reuni-akbar-alumni-tekbang-2026",
    location: "Aula Utama FTB UPI Bandung",
    startAt: new Date("2026-12-12T09:00:00+07:00"),
    endAt: new Date("2026-12-12T15:00:00+07:00"),
    quota: 150,
    description: `Kumpul besar alumni Tekbang dari berbagai angkatan. Acara dimulai dengan sambutan ketua, dilanjutkan sesi berbagi karier, pameran karya alumni, dan makan siang bersama.

Peserta dimohon hadir 15 menit lebih awal untuk proses pendaftaran ulang. Dokumentasi angkatan akan diambil setelah sesi pertama.`,
  },
  {
    title: "Workshop Portofolio & Karier Arsitektur",
    slug: "workshop-portofolio-karier-arsitektur",
    location: "Studio Desain Tekbang, Bandung",
    startAt: new Date("2026-12-19T13:00:00+07:00"),
    endAt: new Date("2026-12-19T16:30:00+07:00"),
    quota: 40,
    description: `Workshop praktis untuk menyusun portofolio arsitektur yang rapi dan relevan dengan kebutuhan industri. Pembahasan meliputi struktur cerita desain, pemilihan proyek, dan teknik presentasi.

Peserta disarankan membawa laptop dan dua contoh proyek terbaik untuk mendapatkan masukan langsung dari narasumber.`,
  },
  {
    title: "Gathering Angkatan 2010–2015",
    slug: "gathering-angkatan-2010-2015",
    location: "Kopi Tekbang, Bandung",
    startAt: new Date("2027-01-09T18:00:00+07:00"),
    endAt: new Date("2027-01-09T21:00:00+07:00"),
    quota: 60,
    description: `Pertemuan santai alumni angkatan 2010 sampai 2015. Tidak ada acara formal; hanya ngopi, berkenalan kembali, dan bertukar cerita tentang perkembangan karier masing-masing.

Peserta boleh membawa teman angkatan lain agar suasana makin ramai.`,
  },
];

const announcementSeeds = [
  {
    title: "Drafter Arsitektur",
    slug: "drafter-arsitektur-pt-ruang-karya",
    company: "PT Ruang Karya",
    location: "Bandung",
    type: "Full-time",
    salary: "Rp 6–8 juta / bulan",
    contact: "pengurus@tekbang.test",
    source: "PENGURUS",
    authorEmail: "pengurus@tekbang.test",
    description: `PT Ruang Karya membuka lowongan Drafter Arsitektur untuk proyek perumahan di Bandung. Kandidat ideal memiliki pengalaman minimal satu tahun dengan AutoCAD dan SketchUp.

Lamaran dikirimkan melalui email pengurus dengan subjek "Drafter Arsitektur – Nama Anda". Pengurus akan meneruskan ke HRD perusahaan.`,
  },
  {
    title: "Site Engineer",
    slug: "site-engineer-pt-bangun-nusantara",
    company: "PT Bangun Nusantara",
    location: "Surabaya",
    type: "Kontrak",
    salary: "Rp 7–9 juta / bulan",
    contact: "siti@tekbang.test",
    source: "ANGGOTA",
    authorEmail: "siti@tekbang.test",
    description: `Anggota alumni menyampaikan lowongan Site Engineer untuk proyek infrastruktur di Surabaya. Penempatan dimulai Januari 2027 selama 12 bulan.

Persyaratan: S1 Teknik Bangunan, paham gambar kerja, dan bersedia ditempatkan di lokasi proyek. Hubungi penulis untuk informasi pendaftaran.`,
  },
  {
    title: "Asisten Perencanaan Wilayah",
    slug: "asisten-perencanaan-wilayah-bappeda-kota-bandung",
    company: "Bappeda Kota Bandung",
    location: "Bandung",
    type: "Magang",
    salary: "Uang saku Rp 2,5 juta / bulan",
    contact: "pengurus@tekbang.test",
    source: "PENGURUS",
    authorEmail: "pengurus@tekbang.test",
    description: `Program magang selama tiga bulan untuk membantu tim perencanaan wilayah dalam pengolahan data spasial dan penyusunan dokumen perencanaan.

Diperioritaskan mahasiswa tingkat akhir atau alumni muda Tekbang yang familiar dengan GIS. Surat rekomendasi dari pengurus dapat diminta melalui email kontak.`,
  },
  {
    title: "Desainer Interior Freelance",
    slug: "desainer-interior-freelance-studio-ruang",
    company: "Studio Ruang",
    location: "Bandung",
    type: "Freelance",
    salary: "Rp 4–6 juta / proyek",
    contact: "rizky@tekbang.test",
    source: "ANGGOTA",
    authorEmail: "rizky@tekbang.test",
    description: `Studio Ruang mencari desainer interior freelance untuk proyek renovasi ruang kerja. Tugas meliputi skema desain, pemilihan material, dan pendampingan eksekusi.

Portofolio wajib dikirimkan. Kandidat dapat berdiskusi langsung dengan penulis lowongan yang juga alumni Tekbang.`,
  },
  {
    title: "Project Manager Konstruksi",
    slug: "project-manager-konstruksi-pt-adhi-tekbang",
    company: "PT Adhi Tekbang",
    location: "Tangerang",
    type: "Full-time",
    salary: "Rp 12–15 juta / bulan",
    contact: "fajar@tekbang.test",
    source: "ANGGOTA",
    authorEmail: "fajar@tekbang.test",
    description: `Lowongan Project Manager untuk proyek gedung perkantoran di Tangerang. Minimum pengalaman lima tahun dalam manajemen konstruksi dan pengendalian kontrak.

Kandidat diharapkan memiliki kemampuan koordinasi tim, administrasi proyek, dan pemahaman keselamatan kerja. Hubungi penulis untuk alur pendaftaran internal.`,
  },
];

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const userIds = new Map<string, string>();

  for (const person of people) {
    const user = await prisma.user.upsert({
      where: { email: person.email },
      update: {
        name: person.name,
        role: person.role,
        passwordHash,
      },
      create: {
        name: person.name,
        email: person.email,
        role: person.role,
        passwordHash,
      },
    });

    userIds.set(person.email, user.id);

    const profile = await prisma.alumniProfile.upsert({
      where: { userId: user.id },
      update: {
        nim: person.nim,
        angkatan: person.angkatan,
        jurusan: JURUSAN,
        fakultas: FAKULTAS,
        noHp: person.noHp,
        alamat: person.alamat,
        pekerjaan: person.pekerjaan,
        perusahaan: person.perusahaan,
        jabatan: person.jabatan,
        linkedin: person.linkedin,
        bio: person.bio,
        isPublic: true,
        verified: person.verified,
        verifiedAt: person.verified ? new Date("2026-11-01T09:00:00+07:00") : null,
      },
      create: {
        userId: user.id,
        nim: person.nim,
        angkatan: person.angkatan,
        jurusan: JURUSAN,
        fakultas: FAKULTAS,
        noHp: person.noHp,
        alamat: person.alamat,
        pekerjaan: person.pekerjaan,
        perusahaan: person.perusahaan,
        jabatan: person.jabatan,
        linkedin: person.linkedin,
        bio: person.bio,
        isPublic: true,
        verified: person.verified,
        verifiedAt: person.verified ? new Date("2026-11-01T09:00:00+07:00") : null,
      },
    });

    await prisma.tracerStudy.upsert({
      where: { alumniProfileId: profile.id },
      update: {
        graduationYear: person.tracer.graduationYear,
        employmentStatus: person.tracer.employmentStatus,
        company: person.tracer.company,
        position: person.tracer.position,
        salaryRange: person.tracer.salaryRange,
        waitMonths: person.tracer.waitMonths,
        fieldMatch: person.tracer.fieldMatch,
        feedback: person.tracer.feedback,
      },
      create: {
        alumniProfileId: profile.id,
        graduationYear: person.tracer.graduationYear,
        employmentStatus: person.tracer.employmentStatus,
        company: person.tracer.company,
        position: person.tracer.position,
        salaryRange: person.tracer.salaryRange,
        waitMonths: person.tracer.waitMonths,
        fieldMatch: person.tracer.fieldMatch,
        feedback: person.tracer.feedback,
      },
    });
  }

  for (const item of newsSeeds) {
    const authorId = userIds.get(item.authorEmail) ?? null;

    await prisma.news.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        excerpt: item.excerpt,
        content: item.content,
        status: item.status,
        publishedAt: item.publishedAt,
        authorId,
      },
      create: {
        title: item.title,
        slug: item.slug,
        excerpt: item.excerpt,
        content: item.content,
        status: item.status,
        publishedAt: item.publishedAt,
        authorId,
      },
    });
  }

  for (const item of eventSeeds) {
    await prisma.event.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        description: item.description,
        location: item.location,
        startAt: item.startAt,
        endAt: item.endAt,
        quota: item.quota,
      },
      create: {
        title: item.title,
        slug: item.slug,
        description: item.description,
        location: item.location,
        startAt: item.startAt,
        endAt: item.endAt,
        quota: item.quota,
        status: "PUBLISHED",
      },
    });
  }

  for (const item of announcementSeeds) {
    const authorId = userIds.get(item.authorEmail) ?? null;
    const authorName =
      people.find((person) => person.email === item.authorEmail)?.name ??
      "Pengurus Ikatan Alumni";

    await prisma.announcement.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        company: item.company,
        location: item.location,
        type: item.type,
        salary: item.salary,
        contact: item.contact,
        description: item.description,
        source: item.source,
        status: "PUBLISHED",
        authorId,
        authorName,
      },
      create: {
        title: item.title,
        slug: item.slug,
        company: item.company,
        location: item.location,
        type: item.type,
        salary: item.salary,
        contact: item.contact,
        description: item.description,
        source: item.source,
        status: "PUBLISHED",
        authorId,
        authorName,
      },
    });
  }

  console.log("Seed selesai.");
  console.log(`Semua akun demo memakai kata sandi: ${DEMO_PASSWORD}`);
  console.log("Pengurus/Admin: pengurus@tekbang.test");
  console.log("Alumni:         andi@tekbang.test, siti@tekbang.test, rizky@tekbang.test");
  console.log("                nadia@tekbang.test, fajar@tekbang.test");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });