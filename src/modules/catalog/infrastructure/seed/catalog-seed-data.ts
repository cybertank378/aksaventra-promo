import type { CatalogSnapshot } from "@/modules/catalog/domain/catalog-snapshot";
import { createPricingPlan } from "@/modules/catalog/domain/pricing-plan";
import { createProductOverview } from "@/modules/catalog/domain/product-overview";
import { createSchoolService } from "@/modules/catalog/domain/school-service";
import { createSiteContentBlock } from "@/modules/catalog/domain/site-content";

const SEED_TIMESTAMP = "2026-04-01T08:00:00.000Z";

export function createInitialCatalogSeed(): CatalogSnapshot {
  const products = [
    createProductOverview({
      id: "prod-cbt-proctoring",
      title: "Aksaventra CBT Proctoring",
      tagline: "Mod CBT 500 concurrent pada 1 VPS terisolasi khusus sekolah",
      summary:
        "Sistem ujian berbasis komputer (Moodle + Mod CBT) dengan alokasi 1 VPS terisolasi khusus per sekolah yang dioptimalkan untuk trafik tinggi agar 500 siswa dapat login, memuat soal, dan auto-save jawaban serentak tanpa lag.",
      iconKey: "shield-check",
      highlights: [
        "1 VPS terisolasi khusus per sekolah (tidak berbagi resource dengan sekolah lain)",
        "Optimasi server penuh untuk menampung hingga 500 peserta ujian konkuren tanpa hambatan",
        "Latensi rendah ke ISP Indonesia (<30 ms) untuk AJAX auto-save jawaban real-time",
        "Anti-cheat safe mode, pengawasan proktor, dan backup otomatis harian S3/R2",
      ],
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createProductOverview({
      id: "prod-portable-engine",
      title: "Aksaventra Portable Exam Engine",
      tagline: "Mini PC Local Hybrid Server anti-putus internet + Cloudflare Tunnel",
      summary:
        "Unit server Mini PC berkecepatan tinggi dilengkapi UPS yang dipasang langsung di jaringan lokal (LAN/Wi-Fi) sekolah dengan enkripsi Cloudflare Tunnel, sehingga ujian tetap berjalan 100% lancar meski koneksi internet sekolah terputus.",
      iconKey: "server",
      highlights: [
        "Akses ujian melalui LAN/Wi-Fi sekolah berkecepatan 1 Gbps (latensi <5 ms)",
        "Tetap berjalan penuh saat koneksi internet sekolah gangguan atau terputus",
        "Akses guru dari rumah via Cloudflare Tunnel tanpa sewa IP Publik statis",
        "Hemat daya listrik (15-25 Watt) dilengkapi UPS pelindung mati lampu",
      ],
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createProductOverview({
      id: "prod-lms-sync",
      title: "Aksaventra LMS Sync",
      tagline: "Ekosistem E-Learning Moodle terkelola siap pakai untuk sekolah",
      summary:
        "Integrasi menyeluruh antara pembelajaran harian Moodle LMS, kustomisasi Mod CBT, identitas subdomain sekolah, hingga impor data siswa, guru, kelas, dan bank soal HOTS/AKM secara terima beres.",
      iconKey: "refresh-cw",
      highlights: [
        "Kustomisasi logo sekolah, nama instansi, dan subdomain khusus sekolah + SSL",
        "Impor data awal hingga 500 akun siswa, guru, kelas, dan mata pelajaran",
        "Dukungan penuh soal HOTS, AKM, gambar, tabel, dan persamaan matematika",
        "Rekap nilai instan siap ekspor serta pendampingan teknis PTS, PAS, dan PAT",
      ],
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
  ];

  const services = [
    createSchoolService({
      id: "svc-setup-server",
      name: "Instalasi & Konfigurasi Server LMS Moodle + Mod CBT (VPS Cloud)",
      category: "INSTALASI_SERVER",
      shortDescription:
        "Penyiapan 1 node VPS Cloud terisolasi berkapasitas 500 concurrent yang dioptimalkan untuk ujian serentak, kustomisasi logo sekolah, subdomain khusus, dan sertifikat SSL aktif.",
      estimatedDuration: "1-2 Hari Kerja",
      price: 300_000,
      currency: "IDR",
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSchoolService({
      id: "svc-migrasi-soal",
      name: "Migrasi Data Awal, Bank Soal HOTS/AKM & Pelatihan Admin",
      category: "MIGRASI_BANK_SOAL",
      shortDescription:
        "Layanan impor data awal (hingga 500 akun siswa, akun guru, kelas, dan mata pelajaran), migrasi bank soal HOTS/AKM ke Moodle + Mod CBT, serta sesi pelatihan singkat admin dan proktor sekolah.",
      estimatedDuration: "1 Hari Kerja",
      price: 200_000,
      currency: "IDR",
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSchoolService({
      id: "svc-workshop-digital",
      name: "Instalasi Mini PC Local Hybrid, Integrasi LAN & Pelatihan Admin",
      category: "PELATIHAN_GURU",
      shortDescription:
        "Pemasangan perangkat Mini PC + UPS ke jaringan LAN/Wi-Fi sekolah, konfigurasi Cloudflare Tunnel tanpa IP Publik, impor 500 akun pengguna, serta pelatihan operasional operator dan proktor.",
      estimatedDuration: "1-2 Hari Kerja",
      price: 500_000,
      currency: "IDR",
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSchoolService({
      id: "svc-pendampingan-ujian",
      name: "Pemeliharaan Tahunan, Backup Cloud & Support Hari-H Ujian",
      category: "MAINTENANCE",
      shortDescription:
        "Paket pemeliharaan dan pembaruan sistem tahunan (Skema Beli Putus Mini PC Tahun ke-2+), layanan Cloudflare Tunnel, backup database harian otomatis ke S3/R2, dan monitoring teknis selama PTS, PAS, dan PAT.",
      estimatedDuration: "1 Tahun Ajaran",
      price: 3_500_000,
      currency: "IDR",
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSchoolService({
      id: "svc-audit-lab-draft",
      name: "Jasa Setup & Tuning Server Fisik / VPS Mandiri Sekolah",
      category: "MAINTENANCE",
      shortDescription:
        "Jasa instalasi, hardening keamanan sistem, serta optimasi performa Moodle + Mod CBT pada server fisik on-premise atau VPS yang disewa sendiri oleh pihak sekolah (Draft internal CMS).",
      estimatedDuration: "2-3 Hari Kerja",
      price: 3_500_000,
      currency: "IDR",
      status: "DRAFT",
      updatedAt: SEED_TIMESTAMP,
    }),
  ];

  const pricingPlans = [
    createPricingPlan({
      id: "plan-ekonomis-mitra",
      name: "Paket Ekonomis (Cloud VPS Mitra)",
      schoolTarget: "500 Concurrent (Cloud VPS)",
      description:
        "Layanan LMS Moodle + Mod CBT siap pakai pada 1 VPS terisolasi dengan biaya setup awal gratis (Rp 0) untuk efisiensi anggaran sekolah.",
      price: 9_000_000,
      currency: "IDR",
      billingCycle: "TAHUNAN",
      features: [
        "1 VPS Cloud terisolasi khusus sekolah berkinerja tinggi dengan penyimpanan cepat berkapasitas besar",
        "Konfigurasi server siap burst traffic dengan optimasi cache dan efisiensi I/O untuk ujian serentak",
        "Kapasitas minimum 500 pengguna konkuren (login, muat soal, & auto-save serentak)",
        "Lokasi server Singapura/Jakarta (port 1 Gbps, latensi <30 ms ke ISP Indonesia)",
        "Gratis biaya setup awal (Rp 0), kustomisasi logo sekolah, & subdomain + SSL aktif",
        "Akses penuh LMS Moodle + Mod CBT fleksibel tanpa iklan dan tanpa shared hosting",
        "Automated off-site backup database harian & snapshot mingguan (S3/R2)",
        "Efisiensi anggaran Dana BOS/Komite: setara Rp 1.500 / siswa / bulan (500 siswa)",
      ],
      isPopular: false,
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createPricingPlan({
      id: "plan-sekolah-mandiri",
      name: "Paket Standar (VPS Cloud / Pinjam Pakai Mini PC)",
      schoolTarget: "500 Concurrent (Dana BOS / Komite)",
      description:
        "Paket paling populer (Rp 875.000/bulan + onboarding Rp 500.000, Total Tahun ke-1 Rp 11.000.000; Tahun ke-2+ Rp 10.500.000/tahun). Bebas pilih Cloud VPS terisolasi atau Pinjam Pakai Mini PC Local Hybrid + UPS.",
      price: 10_500_000,
      currency: "IDR",
      billingCycle: "TAHUNAN",
      features: [
        "Bebas pilih 1 VPS Cloud terisolasi (SG/ID) atau Pinjam Pakai Mini PC Intel N100 + UPS",
        "Kapasitas 500 peserta serentak: latensi <30 ms (VPS) atau <5 ms via LAN 1 Gbps (Mini PC)",
        "Opsi Mini PC Local Hybrid: ujian 100% anti-putus internet + akses guru via Cloudflare Tunnel",
        "Garansi tukar unit perangkat penuh selama berlangganan (khusus opsi Pinjam Pakai Mini PC)",
        "Onboarding terima beres (Rp 500.000 Thn ke-1): instalasi, logo sekolah, & subdomain + SSL",
        "Impor data awal hingga 500 akun siswa, akun guru, kelas, & mata pelajaran siap pakai",
        "Pelatihan singkat admin/proktor sekolah untuk pengelolaan ujian & bank soal HOTS/AKM",
        "Termasuk pemeliharaan, backup otomatis harian S3/R2, update keamanan, & support hari-H PTS/PAS/PAT",
        "Hemat Rp 27-43 juta vs beli server fisik; setara Rp 1.833/siswa/bln (Thn ke-2+ Rp 10,5 jt/thn)",
      ],
      isPopular: true,
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createPricingPlan({
      id: "plan-full-support",
      name: "Paket Full Support (Cloud VPS Prioritas)",
      schoolTarget: "500+ Concurrent (Pendampingan Penuh)",
      description:
        "Solusi Cloud VPS terkelola dengan dukungan teknis prioritas penuh (setup awal Rp 1.000.000, Total Tahun ke-1 Rp 13.000.000) untuk kelancaran ujian berskala besar.",
      price: 12_000_000,
      currency: "IDR",
      billingCycle: "TAHUNAN",
      features: [
        "1 VPS Cloud terisolasi berkapasitas 500+ concurrent dengan tuning performa prioritas",
        "Onboarding & setup menyeluruh (Rp 1.000.000 Thn ke-1): branding, subdomain khusus, & SSL aktif",
        "Impor penuh data akun siswa, guru, rombongan belajar, mata pelajaran, & bank soal awal",
        "Sesi simulasi ujian pra-hari-H dan pelatihan mendalam bagi operator serta proktor sekolah",
        "Monitoring beban server aktif dan tim teknis siaga prioritas sepanjang pekan PTS, PAS, & PAT",
        "Kustomisasi Mod CBT fleksibel sesuai kebijakan evaluasi dan tata tertib ujian sekolah",
        "Backup otomatis harian off-site (S3/R2), snapshot mingguan, & pembaruan keamanan berkala",
        "Bebas biaya listrik 24 jam, pendingin server, & honor admin server khusus (hemat Rp 25-41 juta)",
      ],
      isPopular: false,
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
    createPricingPlan({
      id: "plan-mini-pc-beli-putus",
      name: "Paket Beli Putus Mini PC Hybrid + Lisensi",
      schoolTarget: "500 Concurrent (Hak Milik Sekolah)",
      description:
        "Skema belanja modal (CapEx) Dana BOS: unit Mini PC + UPS menjadi aset inventaris resmi sekolah (Rp 6.500.000) + lisensi sistem & setup (Rp 7.500.000). Tahun ke-2+ maintenance hanya Rp 3.500.000/tahun.",
      price: 14_000_000,
      currency: "IDR",
      billingCycle: "TAHUNAN",
      features: [
        "Hak milik resmi sekolah (inventaris aset): 1 Unit Mini PC Server siap pakai + UPS pelindung mati lampu",
        "Termasuk lisensi sistem LMS Moodle + Mod CBT 500 concurrent, kabel LAN Cat6, & konfigurasi awal",
        "Anti-putus koneksi internet: 500 siswa ujian lewat LAN/Wi-Fi sekolah (1 Gbps, latensi <5 ms)",
        "Akses jarak jauh guru & admin dari rumah via enkripsi Cloudflare Tunnel tanpa sewa IP Publik",
        "Konsumsi daya super hemat (15-25 Watt) dengan UPS pelindung mati lampu mendadak saat ujian",
        "Kustomisasi identitas sekolah (logo & subdomain), impor hingga 500 akun pengguna, & pelatihan admin",
        "Tahun ke-1 sudah termasuk layanan Cloudflare Tunnel, backup cloud harian S3/R2, & support hari-H ujian",
        "Cocok untuk belanja modal (CapEx) Dana BOS karena perangkat server menjadi aset milik sekolah",
        "Tahun ke-2 dst. sangat ekonomis: biaya pemeliharaan, backup cloud, & update hanya Rp 3.500.000/tahun",
      ],
      isPopular: false,
      status: "PUBLISHED",
      updatedAt: SEED_TIMESTAMP,
    }),
  ];

  const siteContents = [
    createSiteContentBlock({
      id: "home-hero",
      pageKey: "home",
      badge: "ISO/IEC 27001 Aligned",
      heading: "Ujian Sekolah Serentak, Aman, dan Siap Offline",
      bodyRichText:
        "Satu ekosistem ujian modern berbasis **Cloud VPS terisolasi** maupun **Mini PC Local Hybrid** untuk kelancaran asesmen sekolah Anda.",
      primaryCtaLabel: "Jadwalkan Demo",
      secondaryCtaLabel: "Eksplor Fitur",
      highlights: [
        "500 Concurrent Stabil",
        "Offline-First LAN",
        "Anti-Cheat Proctoring",
        "Cloud VPS & Mini PC Hybrid|Tetap stabil saat internet sekolah terputus",
      ],
      updatedAt: SEED_TIMESTAMP,
    }),
    createSiteContentBlock({
      id: "home-features-teaser",
      pageKey: "home",
      badge: "Ekosistem Fitur",
      heading: "Tiga Pilar Ujian Modern dalam Satu Platform",
      bodyRichText:
        "Dirancang ringkas untuk kebutuhan **proktor, guru, dan operator lab** sekolah tanpa kerumitan operasional.",
      primaryCtaLabel: "Pelajari Detail Fitur",
      highlights: [
        "Pengawasan ujian serentak yang stabil dengan proteksi anti-cheat aktif.",
        "Server lokal lab komputer yang tetap berjalan penuh tanpa internet publik.",
        "Sinkronisasi data kelas, bank soal HOTS/AKM, dan rekap nilai ke LMS.",
      ],
      updatedAt: SEED_TIMESTAMP,
    }),
    createSiteContentBlock({
      id: "home-services-teaser",
      pageKey: "home",
      badge: "Layanan Pendampingan",
      heading: "Implementasi Terima Beres Didampingi Engineer",
      bodyRichText:
        "Mulai dari **instalasi server**, migrasi bank soal **HOTS/AKM**, hingga pelatihan proktor sebelum hari ujian.",
      primaryCtaLabel: "Lihat Semua Layanan Sekolah",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSiteContentBlock({
      id: "home-pricing-teaser",
      pageKey: "home",
      badge: "Skema Lisensi Sekolah",
      heading: "Biaya Tahunan Transparan untuk BOS & Komite",
      bodyRichText:
        "Pilih paket **Cloud VPS** atau **Mini PC Local Hybrid** yang selaras dengan anggaran tahunan sekolah.",
      primaryCtaLabel: "Bandingkan Semua Paket",
      secondaryCtaLabel: "Lihat Detail Benefit",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSiteContentBlock({
      id: "home-cta-banner",
      pageKey: "home",
      heading: "Siapkan Ujian Sekolah Tanpa Hambatan",
      bodyRichText:
        "Diskusikan kebutuhan perangkat, jumlah peserta, serta simulasi jadwal demo bersama tim **Aksaventra**.",
      primaryCtaLabel: "Jadwalkan Demo",
      secondaryCtaLabel: "Lihat Paket Harga",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSiteContentBlock({
      id: "page-fitur",
      pageKey: "fitur",
      badge: "Fitur & Arsitektur Produk",
      heading: "Tiga Pilar Ekosistem Aplikasi Sekolah",
      bodyRichText:
        "Pelajari cara kerja setiap modul **Aksaventra** untuk ujian serentak, operasional *offline-first* di laboratorium, dan sinkronisasi LMS sekolah.",
      primaryCtaLabel: "Jadwalkan Demo",
      secondaryCtaLabel: "Lihat Paket Harga",
      highlights: [
        "Ingin melihat simulasi langsung di perangkat sekolah Anda?",
        "Pilih skema paket tahunan atau jadwalkan demo teknis bersama tim Aksaventra.",
      ],
      updatedAt: SEED_TIMESTAMP,
    }),
    createSiteContentBlock({
      id: "page-layanan",
      pageKey: "layanan",
      badge: "Layanan Implementasi Sekolah",
      heading: "Katalog Jasa & Pendampingan IT Sekolah",
      bodyRichText:
        "Didampingi langsung oleh engineer pendidikan berpengalaman, mulai dari **instalasi server ujian lokal/cloud**, konversi soal **HOTS/AKM**, hingga pelatihan operator sekolah.",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSiteContentBlock({
      id: "page-harga",
      pageKey: "harga",
      badge: "Transparansi Biaya & Lisensi",
      heading: "Paket Harga & Lisensi Sekolah Aksaventra",
      bodyRichText:
        "Skema biaya transparan per tahun ajaran yang sesuai perencanaan **Dana BOS** maupun **Dana Komite Sekolah**, tersedia pilihan **Cloud VPS terisolasi** maupun **Mini PC Local Hybrid** (Pinjam Pakai atau Beli Putus Hak Milik Sekolah).",
      updatedAt: SEED_TIMESTAMP,
    }),
    createSiteContentBlock({
      id: "site-footer",
      pageKey: "global",
      badge: "Ekosistem Digital Sekolah",
      heading: "Aksaventra",
      bodyRichText:
        "Platform ujian sekolah **CBT Proctoring**, **Portable Exam Engine** *offline-first*, dan integrasi **Moodle LMS**.",
      highlights: [
        "© 2026 Aksaventra EdTech. Seluruh hak cipta dilindungi.",
        "CBT Proctoring · Portable Exam Engine · LMS Sync",
      ],
      updatedAt: SEED_TIMESTAMP,
    }),
  ];

  return Object.freeze({
    products: Object.freeze(products),
    services: Object.freeze(services),
    pricingPlans: Object.freeze(pricingPlans),
    siteContents: Object.freeze(siteContents),
  });
}
