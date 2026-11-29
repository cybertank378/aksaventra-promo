import type { CatalogSnapshot } from "@/modules/catalog/domain/catalog-snapshot";
import { createPricingPlan } from "@/modules/catalog/domain/pricing-plan";
import { createProductOverview } from "@/modules/catalog/domain/product-overview";
import { createSchoolService } from "@/modules/catalog/domain/school-service";

const SEED_TIMESTAMP = "2026-04-01T08:00:00.000Z";

export function createInitialCatalogSeed(): CatalogSnapshot {
  const products = [
    createProductOverview({
      id: "prod-cbt-proctoring",
      title: "Aksaventra CBT Proctoring",
      tagline: "Anti-cheat browser & real-time proctoring",
      summary:
        "Platform ujian berbasis komputer dengan penguncian layar peserta, deteksi perpindahan tab otomatis, dan pemantauan ruang ujian secara langsung untuk menjaga integritas asesmen sekolah.",
      iconKey: "shield-check",
      highlights: [
        "Anti-cheat safe browser & deteksi keluar fokus otomatis",
        "Dashboard proktor real-time untuk ribuan peserta serentak",
        "Zero Lag Concurrent Exam dengan autosave jawaban berkala",
        "Laporan integritas & log aktivitas peserta per sesi",
      ],
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createProductOverview({
      id: "prod-portable-engine",
      title: "Aksaventra Portable Exam Engine",
      tagline: "Server ujian lokal terenkripsi tanpa internet",
      summary:
        "Mesin server ujian portabel berarsitektur offline-first yang berjalan stabil di jaringan LAN sekolah tanpa ketergantungan koneksi internet, dilengkapi enkripsi paket soal end-to-end.",
      iconKey: "server",
      highlights: [
        "100% operasional offline di jaringan LAN/Wi-Fi sekolah",
        "Enkripsi bank soal & jawaban peserta berbasis standar modern",
        "Deployment cepat di mini-PC atau server lokal dalam < 15 menit",
        "Resilient auto-sync hasil ujian ketika koneksi internet tersedia",
      ],
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createProductOverview({
      id: "prod-lms-sync",
      title: "Aksaventra LMS Sync",
      tagline: "Integrasi nilai & ekosistem Moodle LMS otomatis",
      summary:
        "Konektor sinkronisasi dua arah antara mesin ujian Aksaventra, Moodle LMS, dan sistem rekap nilai sekolah untuk menghemat waktu koreksi guru serta mendukung analisis butir soal HOTS/AKM.",
      iconKey: "refresh-cw",
      highlights: [
        "Sinkronisasi dua arah peserta, kelas, dan nilai Moodle LMS",
        "Dukungan penuh format soal HOTS, AKM, audio, dan persamaan matematika",
        "Rekapitulasi nilai instan siap ekspor ke e-Rapor sekolah",
        "Integrasi akun Single Sign-On (SSO) guru dan siswa",
      ],
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
  ];

  const services = [
    createSchoolService({
      id: "svc-setup-server",
      name: "Jasa Setup Server Ujian Lokal/Cloud Sekolah",
      category: "INSTALASI_SERVER",
      shortDescription:
        "Instalasi, hardening keamanan, dan stress-test server ujian Aksaventra pada jaringan lokal (LAN) maupun VPS cloud sekolah agar siap menghadapi ujian serentak tanpa lag.",
      estimatedDuration: "2–3 Hari Kerja",
      price: 1_850_000,
      currency: "IDR",
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSchoolService({
      id: "svc-migrasi-soal",
      name: "Jasa Konversi & Import Soal HOTS/AKM",
      category: "MIGRASI_BANK_SOAL",
      shortDescription:
        "Migrasi menyeluruh bank soal dari dokumen Word, PDF, atau sistem lama ke format digital Aksaventra/Moodle lengkap dengan gambar, tabel, rumus LaTeX, dan verifikasi kunci jawaban.",
      estimatedDuration: "1–2 Hari Kerja",
      price: 950_000,
      currency: "IDR",
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSchoolService({
      id: "svc-workshop-digital",
      name: "Workshop Implementasi Pembelajaran Digital",
      category: "PELATIHAN_GURU",
      shortDescription:
        "Pelatihan intensif bagi guru, proktor, dan operator sekolah dalam menyusun soal AKM, mengoperasikan proctoring CBT, serta mengelola analitik hasil asesmen secara mandiri.",
      estimatedDuration: "2 Hari (Onsite / Online)",
      price: 1_400_000,
      currency: "IDR",
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSchoolService({
      id: "svc-pendampingan-ujian",
      name: "Pendampingan Teknis & Maintenance Ujian Semester",
      category: "MAINTENANCE",
      shortDescription:
        "Tim engineer siaga penuh selama pelaksanaan PTS, PAS, atau ujian sekolah dengan backup database terjadwal, pemantauan trafik server, dan penanganan insiden cepat.",
      estimatedDuration: "1 Periode Ujian (7 Hari)",
      price: 1_250_000,
      currency: "IDR",
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSchoolService({
      id: "svc-audit-lab-draft",
      name: "Audit Kesiapan Infrastruktur Jaringan Lab Komputer",
      category: "MAINTENANCE",
      shortDescription:
        "Evaluasi topologi Wi-Fi, switch jaringan, dan kapasitas perangkat lab sekolah sebelum periode asesmen nasional berskala besar (Draft internal CMS).",
      estimatedDuration: "1–2 Hari Kerja",
      price: 1_100_000,
      currency: "IDR",
      status: "DRAFT",
      updatedAt: SEED_TIMESTAMP,
    }),
  ];

  const pricingPlans = [
    createPricingPlan({
      id: "plan-rintisan",
      name: "Paket Rintisan",
      schoolTarget: "< 300 siswa",
      description:
        "Pilihan ideal untuk sekolah yang ingin mencoba ekosistem ujian digital Aksaventra secara gratis sebelum penerapan penuh.",
      price: 0,
      currency: "IDR",
      billingCycle: "TRIAL",
      features: [
        "Akses Aksaventra CBT Proctoring hingga 150 peserta aktif",
        "Mode Portable Exam Engine uji coba (1 ruang lab)",
        "Template impor bank soal pilihan ganda & esai",
        "Dokumentasi instalasi mandiri & komunitas operator",
      ],
      isPopular: false,
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createPricingPlan({
      id: "plan-sekolah-mandiri",
      name: "Paket Sekolah Mandiri",
      schoolTarget: "300 – 1.000 siswa",
      description:
        "Paket favorit sekolah menengah untuk penyelenggaraan PTS, PAS, dan tryout serentak dengan stabilitas tinggi.",
      price: 1_500_000,
      currency: "IDR",
      billingCycle: "SEMESTER",
      features: [
        "Aksaventra CBT Proctoring lengkap + Anti-Cheat Safe Mode",
        "Aksaventra Portable Exam Engine (Offline-First LAN)",
        "Integrasi sinkronisasi nilai otomatis ke Moodle LMS",
        "Dukungan teknis prioritas operator selama masa ujian",
        "Gratis 1 sesi onboarding admin & simulasi ujian",
      ],
      isPopular: true,
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createPricingPlan({
      id: "plan-sekolah-unggulan",
      name: "Paket Sekolah Unggulan",
      schoolTarget: "Unlimited siswa / Yayasan",
      description:
        "Dirancang untuk sekolah unggulan, multi-unit yayasan, atau dinas pendidikan yang membutuhkan skala besar dan SLA khusus.",
      price: 2_750_000,
      currency: "IDR",
      billingCycle: "SEMESTER",
      features: [
        "Seluruh fitur Paket Sekolah Mandiri tanpa batas jumlah siswa",
        "Multi-kampus & dashboard konsolidasi yayasan terpusat",
        "Integrasi SSO sekolah, Moodle LMS, & ekspor e-Rapor kustom",
        "Dedicated technical engineer + SLA uptime 99,9%",
        "Termasuk 1x audit performa & backup terenkripsi berkala",
      ],
      isPopular: false,
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
  ];

  return Object.freeze({
    products: Object.freeze(products),
    services: Object.freeze(services),
    pricingPlans: Object.freeze(pricingPlans),
  });
}
