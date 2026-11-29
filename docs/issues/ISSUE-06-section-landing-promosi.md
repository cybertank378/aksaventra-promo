# ISSUE-06: Section Otonom Landing Page Promosi Aksaventra (Hero, Penjelasan Aplikasi, Jasa, & Harga)

**Label:** `epic:frontend-public`, `priority:high`, `autonomous-scope:sections/promotion`  
**Penanggung Jawab:** Front-End Engineer  

## 1. Konteks & Latar Belakang
Pengunjung utama website ini adalah Kepala Sekolah, Wakil Kepala Bidang Kurikulum, Operator Sekolah, dan Pengurus Yayasan. Halaman depan harus mampu menjelaskan nilai guna aplikasi **Aksaventra** secara singkat, padat, dan meyakinkan dalam hitungan detik, sekaligus menampilkan katalog jasa pendukung serta transparansi paket harga.

## 2. Tujuan Pembuatan
Membangun section UI otonom di `src/sections/promotion/` yang mengonsumsi data dari modul `catalog` serta mengirimkan form konsultasi ke modul `inquiry` melalui *custom hooks* tanpa menyentuh detail infrastruktur secara langsung.

## 3. Kebutuhan Teknis
* **Sub-Komponen Section (100% menggunakan Atomic Components dari `@/components/ui/`):**
  * `HeroAksaventraSection`: Headline tajam tentang ekosistem ujian & digitalisasi sekolah Aksaventra, ringkasan metrik (misal: *Zero Lag Concurrent Exam*, *Offline-First Engine*), dan tombol CTA ("Lihat Paket Harga" & "Konsultasi Sekolah").
  * `ProductOverviewSection`: Penjelasan singkat 3 pilar aplikasi Aksaventra (CBT Proctoring, Portable Engine, LMS Sync) dalam layout kartu modern.
  * `SchoolServicesSection`: Katalog jasa sekolah dengan filter kategori interaktif (Semua, Instalasi Server, Pelatihan, Migrasi Soal).
  * `PricingComparisonSection`: Kartu perbandingan paket harga transparan dengan highlight paket terpopuler dan rincian fitur per tier.
  * `SchoolInquiryModal`: Dialog permintaan penawaran/demo aplikasi untuk sekolah.
* **Otonomi Section:** Dilengkapi `context/` dan `hooks/` internal (`usePromotionCatalog.ts`) sehingga section ini dapat dipasang atau dicabut dari `src/app/page.tsx` tanpa error.

## 4. Kriteria Penerimaan (Acceptance Criteria)
- [ ] Nol penggunaan tag HTML native di seluruh file dalam `src/sections/promotion/`.
- [ ] Tampilan responsif optimal pada layar mobile (375px), tablet (768px), dan desktop (1440px) tanpa *horizontal overflow*.
