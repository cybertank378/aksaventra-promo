# ISSUE-03: Core Domain & Application Use Cases (Produk Aksaventra, Jasa Sekolah, & Paket Harga)

**Label:** `epic:core-domain`, `priority:high`, `autonomous-scope:modules/catalog`  
**Penanggung Jawab:** Backend / Domain Engineer  

## 1. Konteks & Latar Belakang
Website promosi ini memiliki tiga pilar utama informasi yang perlu dikelola:
1. **Penjelasan Singkat Aplikasi Aksaventra:** Informasi produk inti (Aksaventra CBT Proctoring, Aksaventra Portable Exam Engine berbasis offline/LAN, dan Integrasi Moodle LMS).
2. **Katalog Jasa & Layanan Sekolah:** Jasa instalasi server ujian sekolah, migrasi bank soal, pelatihan operator/guru, dan pendampingan asesmen digital.
3. **Skema Paket Harga (Pricing Tiers):** Paket *Starter Sekolah*, *Pro CBT Enterprise*, dan *Custom Yayasan/Dinas* (mendukung harga bulanan/tahunan serta fitur unggulan).

## 2. Tujuan Pembuatan
Membangun modul otonom `src/modules/catalog/` (beserta modul pendukung `src/modules/welcome/`) yang berisi *Entities*, *Value Objects*, *Repository Ports*, dan *Use Cases* murni TypeScript tanpa ketergantungan framework.

## 3. Kebutuhan Teknis
* **Domain Layer (`src/modules/catalog/domain/`):**
  * Entity `ProductOverview`: Judul modul aplikasi Aksaventra, ringkasan arsitektur/keunggulan, ikon/ilustrasi, dan highlight fitur.
  * Entity `SchoolService`: ID, nama jasa, kategori (`INSTALASI_SERVER`, `PELATIHAN_GURU`, `MIGRASI_BANK_SOAL`, `MAINTENANCE`), deskripsi singkat, estimasi durasi, dan status publikasi (`DRAFT` | `PUBLISHED`).
  * Entity `PricingPlan`: ID, nama paket, target sekolah (misal: `< 300 siswa`, `Unlimited siswa`), harga IDR (Value Object `Money` yang mencegah nilai negatif), daftar fitur, dan flag `isPopular`.
* **Application Layer (`src/modules/catalog/application/`):**
  * Ports: `CatalogRepositoryPort`.
  * Use Cases: `GetPublicCatalogUseCase` (hanya mengambil item berstatus `PUBLISHED`), `CreateCatalogItemUseCase`, `UpdateCatalogItemUseCase`, `DeleteCatalogItemUseCase`.

## 4. Kriteria Penerimaan (Acceptance Criteria)
- [ ] Nol impor dari `next/*`, `react`, atau library UI di dalam folder `domain/` dan `application/`.
- [ ] Value Object `Money` menolak harga negatif atau format mata uang tidak valid di level domain.
