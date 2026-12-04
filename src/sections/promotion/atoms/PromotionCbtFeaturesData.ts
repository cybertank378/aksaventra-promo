import {
  CalendarClock,
  Database,
  FileSpreadsheet,
  GraduationCap,
  ShieldAlert,
  Users,
  WifiOff,
} from "lucide-react";
import type * as React from "react";

export interface CbtFeatureItem {
  readonly title: string;
  readonly description: string;
  readonly subItems?: readonly string[];
}

export interface CbtFeaturePillar {
  readonly id: string;
  readonly numberLabel: string;
  readonly shortTabLabel: string;
  readonly title: string;
  readonly description: string;
  readonly icon: React.ComponentType<{ className?: string }>;
  readonly accentTag: string;
  readonly items: readonly CbtFeatureItem[];
}

export const CBT_ARCHITECTURE_OVERVIEW = {
  badge: "ARSITEKTUR & KAPABILITAS INTI CBT",
  title: "Dokumentasi 7 Fitur Utama Aksaventra CBT",
  summary:
    "Aksaventra CBT adalah sistem ujian berbasis komputer (Computer-Based Test) yang dibangun menggunakan Next.js, Prisma, dan Redis dengan pendekatan Clean Architecture untuk mendukung pelaksanaan ujian skala besar secara aman, tahan gangguan jaringan, serta terintegrasi dengan Moodle.",
  techBadges: [
    "Next.js + Prisma Clean Architecture",
    "Redis + Docker Siap Pakai",
    "Offline-First IndexedDB (Dexie)",
    "KaTeX + Anti-XSS HTML/SVG",
    "Moodle SSO, Proxy & Webhook",
  ],
} as const;

export const CBT_CORE_FEATURE_PILLARS: readonly CbtFeaturePillar[] = [
  {
    id: "manajemen-ujian",
    numberLabel: "01",
    shortTabLabel: "01 Manajemen Ujian",
    title: "Manajemen Ujian & Penjadwalan",
    description: "Pengelolaan siklus ujian secara menyeluruh melalui dasbor admin:",
    icon: CalendarClock,
    accentTag: "Admin & Roster",
    items: [
      {
        title: "CRUD & Penjadwalan Ujian",
        description: "Pembuatan, pembaruan, penghapusan, serta pengaturan jadwal sesi ujian.",
      },
      {
        title: "Manajemen Peserta & Grup",
        description:
          "Pengaturan daftar peserta ujian (roster) dan pembagian kelompok/grup peserta.",
      },
      {
        title: "Exam Snapshot",
        description:
          "Pembekuan konfigurasi dan susunan soal (snapshot) saat ujian berlangsung guna menjaga konsistensi data.",
      },
    ],
  },
  {
    id: "bank-soal",
    numberLabel: "02",
    shortTabLabel: "02 Bank Soal",
    title: "Bank Soal & Impor Dokumen",
    description: "Pengelolaan bank soal yang fleksibel dan mendukung berbagai format konten:",
    icon: FileSpreadsheet,
    accentTag: "Word, Excel & KaTeX",
    items: [
      {
        title: "Manajemen & Pengelompokan Soal",
        description:
          "Pembuatan soal, penerapan aturan bisnis soal, serta pengelompokan soal secara massal.",
      },
      {
        title: "Impor Massal (Excel, CSV, & Word)",
        description: "Mendukung impor soal dari dokumen spreadsheet maupun Microsoft Word.",
      },
      {
        title: "Dukungan Konten Kaya & Keamanan",
        description:
          "Mendukung rumus matematika dengan KaTeX, editor HTML, serta sanitasi HTML dan SVG untuk mencegah kerentanan XSS.",
      },
    ],
  },
  {
    id: "ujian-siswa",
    numberLabel: "03",
    shortTabLabel: "03 Offline-First",
    title: "Pelaksanaan Ujian Siswa (Tahan Gangguan Jaringan)",
    description: "Pengalaman pengerjaan ujian yang andal bagi siswa:",
    icon: WifiOff,
    accentTag: "IndexedDB & Batch Sync",
    items: [
      {
        title: "Alur Lobi & Ruang Ujian",
        description:
          "Siswa masuk melalui lobi ujian, melakukan verifikasi token ujian, lalu mengakses ruang pengerjaan soal.",
      },
      {
        title: "Penyimpanan Lokal (Offline-First Vault)",
        description:
          "Jawaban siswa disimpan secara lokal di peramban menggunakan IndexedDB (Dexie) untuk mencegah kehilangan data saat koneksi terputus.",
      },
      {
        title: "Sinkronisasi Antrean & Pemulihan Jawaban",
        description:
          "Jawaban dikirim secara berkala dalam bentuk batch dan dapat dipulihkan kembali secara otomatis (rehydration) jika halaman dimuat ulang.",
      },
      {
        title: "Timer Akurat & Penilaian Otomatis",
        description:
          "Penghitungan sisa waktu berbasis selisih waktu server serta kalkulasi skor otomatis saat ujian dikumpulkan.",
      },
    ],
  },
  {
    id: "proctoring-keamanan",
    numberLabel: "04",
    shortTabLabel: "04 Proctoring",
    title: "Pengawasan Real-Time (Proctoring) & Keamanan",
    description: "Sistem pengawasan langsung untuk menjaga integritas ujian:",
    icon: ShieldAlert,
    accentTag: "Security Strike & Live Chat",
    items: [
      {
        title: "Pemantauan Peserta Langsung",
        description:
          "Dasbor pengawas untuk memantau status pengerjaan dan aktivitas peserta secara berkala.",
      },
      {
        title: "Deteksi & Evaluasi Pelanggaran",
        description: "Pencatatan pelanggaran keamanan (security strike) selama ujian berlangsung.",
      },
      {
        title: "Tindakan Kontrol Pengawas",
        description: "Kontrol langsung pengawas pada sesi aktif untuk setiap peserta:",
        subItems: [
          "Mengunci dan membuka kunci pelanggaran peserta",
          "Menambah durasi waktu ujian peserta tertentu",
          "Memaksa pengumpulan jawaban (force submit)",
          "Mereset ikatan perangkat (device binding) jika peserta perlu berpindah perangkat",
        ],
      },
      {
        title: "Keamanan Sesi & Token",
        description:
          "Pembatasan login pada satu perangkat serta rotasi token ruangan ujian secara berkala.",
      },
      {
        title: "Live Chat Pengawas",
        description: "Fitur komunikasi real-time berbasis streaming antara pengawas dan sistem.",
      },
    ],
  },
  {
    id: "data-master-pdf",
    numberLabel: "05",
    shortTabLabel: "05 Data Master & PDF",
    title: "Manajemen Data Master, Ruangan & Kartu Ujian",
    description: "Pengelolaan data akademik dan operasional ujian:",
    icon: Users,
    accentTag: "Denah Kursi & Kartu PDF",
    items: [
      {
        title: "Data Akademik & Staf",
        description:
          "Pengelolaan data siswa, kelas, mata pelajaran, ruangan, serta pengaturan peran pengguna/staf secara massal.",
      },
      {
        title: "Impor & Ekspor Data",
        description:
          "Dukungan impor dan ekspor data kelas maupun siswa menggunakan format CSV/Excel.",
      },
      {
        title: "Pengaturan Kursi & Cetak PDF",
        description:
          "Penempatan kursi peserta di ruangan ujian serta pembuatan dokumen PDF otomatis untuk denah kursi ruangan dan kartu peserta ujian.",
      },
    ],
  },
  {
    id: "nilai-moodle",
    numberLabel: "06",
    shortTabLabel: "06 Nilai & Moodle",
    title: "Rekapitulasi Nilai, Pengumuman & Integrasi Moodle",
    description: "Fitur pelaporan, komunikasi, dan integrasi dengan sistem LMS eksternal:",
    icon: GraduationCap,
    accentTag: "SSO, Proxy & Webhook",
    items: [
      {
        title: "Rekapitulasi & Hasil Ujian",
        description: "Perhitungan rekap nilai per sesi ujian lengkap dengan dukungan ekspor data.",
      },
      {
        title: "Manajemen Pengumuman",
        description: "Fitur pengelolaan pengumuman internal untuk peserta maupun staf.",
      },
      {
        title: "Integrasi Moodle",
        description:
          "Mendukung autentikasi Single Sign-On via Moodle Launch Token, proxy Web Service Moodle, serta sinkronisasi data otomatis melalui webhook.",
      },
    ],
  },
  {
    id: "infrastruktur-performa",
    numberLabel: "07",
    shortTabLabel: "07 Infrastruktur",
    title: "Infrastruktur, Database & Performa",
    description:
      "Arsitektur produksi fleksibel yang siap diuji beban konkuren untuk ribuan peserta ujian:",
    icon: Database,
    accentTag: "MariaDB / PostgreSQL / Redis",
    items: [
      {
        title: "Fleksibilitas Database",
        description: "Mendukung perpindahan skema database antara MariaDB dan PostgreSQL.",
      },
      {
        title: "Caching & Deployment",
        description: "Menggunakan Redis dan dilengkapi konfigurasi Docker siap pakai.",
      },
      {
        title: "Uji Beban (Benchmark)",
        description:
          "Tersedia skrip pengujian beban konkuren untuk memverifikasi kesiapan server menghadapi banyak peserta bersamaan.",
      },
    ],
  },
] as const;
