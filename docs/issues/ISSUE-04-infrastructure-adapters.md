# ISSUE-04: Infrastructure Adapters & API Routes (Persistency Katalog & CMS)

**Label:** `epic:infrastructure`, `priority:high`, `autonomous-scope:modules/catalog/infrastructure`  
**Penanggung Jawab:** Full-Stack Engineer  

## 1. Konteks & Latar Belakang
Agar modul `catalog` dan `inquiry` tetap independen terhadap sumber penyimpanan data (baik saat berjalan dengan penyimpanan lokal/In-Memory saat demo maupun saat dihubungkan ke database PostgreSQL melalui Prisma 7 `@prisma/adapter-pg`), dibutuhkan *Secondary Adapters* dan *Primary HTTP Adapters* pada Next.js App Router.

## 2. Tujuan Pembuatan
Mengimplementasikan adapter persistensi data (`InMemory`, `LocalStorage`, `Prisma 7`) dan endpoint API Route di `src/app/api/catalog` serta `src/app/api/inquiry` lengkap dengan *seed data* awal mengenai profil aplikasi Aksaventra, layanan IT sekolah, dan daftar paket harga.

## 3. Kebutuhan Teknis
* **Secondary Adapter (`src/modules/catalog/infrastructure/adapters/` & `src/modules/inquiry/infrastructure/adapters/`):**
  * `InMemoryCatalogAdapter`, `LocalStorageCatalogAdapter`, `PrismaCatalogAdapter`, dan `HttpCatalogAdapter` untuk `CatalogRepositoryPort`.
  * `InMemoryInquiryAdapter`, `PrismaInquiryAdapter`, dan `HttpInquiryAdapter` untuk `InquiryRepositoryPort`.
  * Menyediakan *Initial Seed Data* realistis:
    * **Profil Aksaventra:** Penjelasan Aksaventra CBT (Anti-cheat browser & real-time proctoring), Aksaventra Portable Engine (Server ujian lokal terenkripsi tanpa internet), dan Aksaventra Sync (Integrasi nilai otomatis).
    * **Jasa Sekolah:** Jasa Setup Server Ujian Lokal/Cloud Sekolah, Jasa Konversi & Import Soal HOTS/AKM, Workshop Implementasi Pembelajaran Digital, dan Pendampingan Teknis Ujian.
    * **Paket Harga:** Paket Rintisan (Gratis/Trial), Paket Sekolah Mandiri (Rp 1.500.000/semester), dan Paket Sekolah Unggulan (Rp 2.750.000/semester).
* **Primary Adapter (`src/app/api/catalog/route.ts` & `src/app/api/inquiry/route.ts`):**
  * Handler RESTful (`GET`, `POST`, `PUT`, `DELETE`) dengan validasi skema Zod ketat di batas masuk (*boundary*), autentikasi sesi CMS Argon2id/HMAC-SHA256, serta perlindungan CSRF & Same-Origin.

## 4. Kriteria Penerimaan (Acceptance Criteria)
- [ ] Data awal (seed) langsung tersedia saat aplikasi pertama kali dijalankan.
- [ ] Perubahan data dari CMS langsung tersimpan dan terbaca konsisten oleh endpoint `GET /api/catalog`.
