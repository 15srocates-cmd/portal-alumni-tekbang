export const ABOUT_INTRO = {
  title: "Ikatan Alumni Pendidikan Teknik Bangunan UPI Bandung",
  paragraphs: [
    "Ikatan Alumni Tekbang adalah wadah komunikasi, kolaborasi, dan pengembangan karier bagi lulusan, mahasiswa tingkat akhir, serta tenaga pengajar Pendidikan Teknik Bangunan UPI Bandung. Organisasi ini menjadi jembatan antara alumni dan Program Studi di lingkungan FPTI UPI.",
    "Melalui aplikasi ini, anggota dapat mengikuti berita dan agenda, mencari rekan alumni, memperbarui profil, serta mengakses informasi lowongan yang dibagikan pengurus maupun anggota.",
  ],
  vision:
    "Menjadi komunitas alumni Tekbang yang aktif, solid, dan berkontribusi bagi kemajuan pendidikan teknik bangunan di Indonesia.",
  mission: [
    "Menghubungkan alumni Tekbang lintas angkatan melalui direktori, kegiatan, dan kanal komunikasi.",
    "Mendukung pengembangan karier alumni lewat mentoring, lowongan, dan workshop.",
    "Menjaga hubungan dengan Program Studi Pendidikan Teknik Bangunan dan FPTI UPI.",
    "Mendorong kontribusi alumni pada kegiatan kampus, riset, dan pembangunan komunitas.",
  ],
  values: [
    {
      name: "Kebersamaan",
      detail: "Saling mendukung lintas angkatan.",
    },
    {
      name: "Keprofesionalan",
      detail: "Menjaga integritas dan kompetensi.",
    },
    {
      name: "Inovasi",
      detail: "Terbuka pada ide dan kolaborasi baru.",
    },
    {
      name: "Kontribusi",
      detail: "Memberi manfaat bagi kampus dan masyarakat.",
    },
  ],
  history: [
    {
      year: "Awal",
      text: "Alumni Tekbang mulai berkomunikasi lewat grup dan pertemuan angkatan.",
    },
    {
      year: "Pembentukan",
      text: "Ikatan Alumni dibentuk untuk menyatukan alumni lintas angkatan.",
    },
    {
      year: "Kini",
      text: "Kegiatan diperluas ke mentoring, lowongan, dan kolaborasi dengan FPTI UPI.",
    },
  ],
};

export type LegalArticle = {
  pasal: string;
  judul: string;
  isi: string;
};

export const AD_ARTICLES: LegalArticle[] = [
  {
    pasal: "Pasal 1",
    judul: "Nama",
    isi: "Organisasi ini bernama Ikatan Alumni Pendidikan Teknik Bangunan UPI Bandung, disingkat Ikatan Alumni Tekbang.",
  },
  {
    pasal: "Pasal 2",
    judul: "Tujuan",
    isi: "Mengembangkan solidaritas, komunikasi, dan kontribusi alumni bagi program studi, fakultas, dan masyarakat.",
  },
  {
    pasal: "Pasal 3",
    judul: "Keanggotaan",
    isi: "Anggota terdiri dari lulusan, mahasiswa tingkat akhir, dan tenaga pengajar Tekbang yang mendaftar serta terverifikasi.",
  },
  {
    pasal: "Pasal 4",
    judul: "Organisasi",
    isi: "Organisasi dipimpin oleh pengurus yang terdiri dari ketua, wakil ketua, sekretaris, bendahara, dan koordinator bidang.",
  },
  {
    pasal: "Pasal 5",
    judul: "Kegiatan",
    isi: "Kegiatan meliputi reuni, mentoring, publikasi lowongan, workshop, dan kegiatan kolaboratif lainnya.",
  },
  {
    pasal: "Pasal 6",
    judul: "Keuangan",
    isi: "Keuangan bersifat transparan dan dipertanggungjawabkan dalam rapat anggota secara berkala.",
  },
];

export const ART_ARTICLES: LegalArticle[] = [
  {
    pasal: "Pasal 1",
    judul: "Pendaftaran",
    isi: "Calon anggota mendaftar dengan email aktif, melengkapi profil, dan menunggu verifikasi pengurus.",
  },
  {
    pasal: "Pasal 2",
    judul: "Hak anggota",
    isi: "Anggota berhak mengakses direktori, mengikuti kegiatan, memasang lowongan, dan memberikan masukan.",
  },
  {
    pasal: "Pasal 3",
    judul: "Kewajiban anggota",
    isi: "Anggota wajib menjaga nama baik organisasi dan menggunakan data dengan bertanggung jawab.",
  },
  {
    pasal: "Pasal 4",
    judul: "Rapat",
    isi: "Rapat anggota diselenggarakan minimal satu kali setahun; rapat pengurus dapat diadakan sesuai kebutuhan.",
  },
  {
    pasal: "Pasal 5",
    judul: "Kode etik",
    isi: "Setiap anggota menghindari diskriminasi, hoaks, dan pemanfaatan komunitas untuk kepentingan pribadi yang merugikan.",
  },
];

export type BoardMember = {
  name: string;
  role: string;
  angkatan: string;
  focus: string;
  email: string;
};

export const BOARD_MEMBERS: BoardMember[] = [
  {
    name: "Dr. Ir. H. Suparman, MT",
    role: "Ketua",
    angkatan: "2005",
    focus: "Koordinasi umum dan hubungan dengan FPTI UPI",
    email: "pengurus@tekbang.test",
  },
  {
    name: "Fajar Ramadhan",
    role: "Wakil Ketua",
    angkatan: "2009",
    focus: "Program kegiatan dan kerja sama eksternal",
    email: "fajar@tekbang.test",
  },
  {
    name: "Siti Nurhaliza",
    role: "Sekretaris",
    angkatan: "2012",
    focus: "Administrasi anggota dan dokumentasi kegiatan",
    email: "siti@tekbang.test",
  },
  {
    name: "Rizky Mahendra",
    role: "Bendahara",
    angkatan: "2018",
    focus: "Keuangan dan transparansi kegiatan",
    email: "rizky@tekbang.test",
  },
  {
    name: "Andi Pratama",
    role: "Koordinator Keanggotaan",
    angkatan: "2015",
    focus: "Verifikasi anggota dan direktori alumni",
    email: "andi@tekbang.test",
  },
  {
    name: "Nadia Putri",
    role: "Koordinator Karier",
    angkatan: "2020",
    focus: "Mentoring, lowongan, dan pengembangan portofolio",
    email: "nadia@tekbang.test",
  },
];