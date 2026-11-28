# ISSUE-04: Infrastructure Adapters & API Routes (Persistency Katalog & CMS)

**Label:** `epic:infrastructure`, `priority:high`, `autonomous-scope:modules/catalog/infrastructure`  
**Penanggung Jawab:** Full-Stack Engineer  

## 1. Konteks & Latar Belakang
Agar modul `catalog` dan `welcome` tetap independen terhadap sumber penyimpanan data (baik saat berjalan dengan penyimpanan lokal/JSON saat demo maupun saat dihubungkan ke database produksi seperti PostgreSQL/Prisma), dibutuhkan *Secondary Adapters* dan *Primary HTTP Adapters* pada Next.js App Router.

## 2. Tujuan Pembuatan
Mengimplementasikan adapter persistensi data dan endpoint API Route di `src/app/api/` lengkap dengan *seed data* awal mengenai profil aplikasi Aksaventra, layanan IT sekolah, dan daftar paket harga.

## 3. Kebutuhan Teknis
* **Secondary Adapter (`src/modules/catalog/infrastructure/adapters/`):**
  * `LocalStorageCatalogAdapter` / `InMemoryCatalogAdapter` yang mengimplementasikan `CatalogRepositoryPort`.
  * Menyediakan *Initial Seed Data* realistis:
    * **Profil Aksaventra:** Penjelasan Aksaventra CBT (Anti-cheat browser & real-time proctoring), Aksaventra Portable Engine (Server ujian lokal terenkripsi tanpa internet), dan Aksaventra Sync (Integrasi nilai otomatis).
    * **Jasa Sekolah:** Jasa Setup Server Ujian Lokal/Cloud Sekolah, Jasa Konversi & Import Soal HOTS/AKM, dan Workshop Implementasi Pembelajaran Digital.
    * **Paket Harga:** Paket Rintisan (Gratis/Trial), Paket Sekolah Mandiri (Rp 1.500.000/semester), dan Paket Sekolah Unggulan (Rp 2.750.000/semester).
* **Primary Adapter (`src/app/api/catalog/route.ts`):**
  * Handler RESTful (`GET`, `POST`, `PUT`, `DELETE`) dengan validasi skema ketat di batas masuk (*boundary*).

## 4. Kriteria Penerimaan (Acceptance Criteria)
- [ ] Data awal (seed) langsung tersedia saat aplikasi pertama kali dijalankan.
- [ ] Perubahan data dari CMS langsung tersimpan dan terbaca konsisten oleh endpoint `GET /api/catalog`.
