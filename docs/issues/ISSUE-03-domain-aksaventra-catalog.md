# ISSUE-03: Core Domain & Application Use Cases (Produk Aksaventra, Jasa Sekolah, & Paket Harga)

**Label:** `epic:core-domain`, `priority:high`, `autonomous-scope:modules/catalog`  
**Penanggung Jawab:** Backend / Domain Engineer  

## 1. Konteks & Latar Belakang
Website promosi ini memiliki tiga pilar utama informasi yang perlu dikelola:
1. **Penjelasan Singkat Aplikasi Aksaventra:** Informasi produk inti (Aksaventra CBT Proctoring, Aksaventra Portable Exam Engine berbasis offline/LAN, dan Integrasi Moodle LMS).
2. **Katalog Jasa & Layanan Sekolah:** Jasa instalasi server ujian sekolah, migrasi bank soal, pelatihan operator/guru, dan pendampingan asesmen digital.
3. **Skema Paket Harga (Pricing Tiers):** Paket *Starter Sekolah*, *Pro CBT Enterprise*, dan *Custom Yayasan/Dinas* (mendukung harga bulanan/tahunan serta fitur unggulan).

## 2. Tujuan Pembuatan
Membangun dua modul domain otonom: `src/modules/catalog/` dan `src/modules/inquiry/` yang berisi *Entities*, *Value Objects*, *Repository Ports*, dan *Use Cases* murni TypeScript tanpa ketergantungan framework.

## 3. Kebutuhan Teknis
* **Modul `catalog` (`src/modules/catalog/`):**
  * **Domain Layer:**
    * Entity `ProductOverview`: Judul modul aplikasi Aksaventra, tagline, ringkasan arsitektur/keunggulan, ikon/ilustrasi, highlight fitur, dan status publikasi (`DRAFT` | `PUBLISHED`).
    * Entity `SchoolService`: ID, nama jasa, kategori (`INSTALASI_SERVER`, `PELATIHAN_GURU`, `MIGRASI_BANK_SOAL`, `MAINTENANCE`), deskripsi singkat, estimasi durasi, estimasi harga IDR (`Money`), dan status publikasi (`DRAFT` | `PUBLISHED`).
    * Entity `PricingPlan`: ID, nama paket, target sekolah (misal: `< 300 siswa`, `Unlimited siswa`), harga IDR (Value Object `Money` yang mencegah nilai negatif), siklus penagihan, daftar fitur, flag `isPopular`, dan status publikasi.
  * **Application Layer:**
    * Ports: `CatalogRepositoryPort`, `AuditLoggerPort`.
    * Use Cases: `GetPublicCatalogUseCase` (hanya mengambil item berstatus `PUBLISHED`), `GetAdminCatalogUseCase`, `CreateCatalogItemUseCase`, `UpdateCatalogItemUseCase`, `DeleteCatalogItemUseCase`.
* **Modul `inquiry` (`src/modules/inquiry/`):**
  * **Domain Layer:**
    * Entity `SchoolInquiry`: ID referensi (`INQ-...`), nama sekolah, nama narahubung, email sekolah tervalidasi, nomor WhatsApp/telepon, perkiraan jumlah siswa, topik kebutuhan, catatan opsional, dan status tindak lanjut (`NEW` | `CONTACTED` | `DEMO_SCHEDULED` | `CLOSED`).
  * **Application Layer:**
    * Ports: `InquiryRepositoryPort`.
    * Use Cases: `SubmitSchoolInquiryUseCase`, `ListSchoolInquiriesUseCase`, `UpdateInquiryStatusUseCase`.

## 4. Kriteria Penerimaan (Acceptance Criteria)
- [ ] Nol impor dari `next/*`, `react`, atau library UI di dalam folder `domain/` dan `application/` pada `catalog` dan `inquiry`.
- [ ] Nol impor silang langsung antara `src/modules/catalog/` dan `src/modules/inquiry/`.
- [ ] Value Object `Money` menolak harga negatif atau format mata uang tidak valid di level domain, dan `SchoolInquiry` memvalidasi kontak sekolah serta transisi status secara ketat.
