# ISSUE-07: Section Otonom CMS Manajemen Konten (Pengelolaan Aplikasi, Jasa, & Harga)

**Label:** `epic:frontend-cms`, `priority:high`, `autonomous-scope:sections/cms`  
**Penanggung Jawab:** Full-Stack / Front-End Engineer  

## 1. Konteks & Latar Belakang
Tim admin Aksaventra perlu memperbarui deskripsi fitur aplikasi, menambah layanan baru untuk sekolah, mengubah nominal paket harga promo, serta mengatur visibilitas konten (`DRAFT` vs `PUBLISHED`) secara mandiri tanpa harus mengubah kode sumber.

## 2. Tujuan Pembuatan
Membangun section CMS otonom di `src/sections/cms/` yang diakses melalui rute `/cms` (atau `/admin`) dengan antarmuka pengelolaan konten yang bersih (*Antislop UI*).

## 3. Kebutuhan Teknis
* **Fitur Pengelolaan Konten CMS:**
  * **Tab 1 — Manajemen Penjelasan Aplikasi Aksaventra:** Edit ringkasan produk, tagline, dan poin keunggulan utama yang tampil di landing page.
  * **Tab 2 — Manajemen Jasa Sekolah:** Tabel daftar layanan dengan pencarian cepat, tombol *Quick Toggle* status (`PUBLISHED` / `DRAFT`), serta modal form Tambah/Edit Jasa.
  * **Tab 3 — Manajemen Paket Harga:** Form pengaturan nama paket, harga (IDR), siklus penagihan, daftar benefit fitur, dan penanda *Recommended Badge*.
  * **Tab 4 — Inbox Inquiry Sekolah:** Tabel daftar permintaan demo/konsultasi dari sekolah beserta filter & kontrol pembaruan status tindak lanjut (`NEW` | `CONTACTED` | `DEMO_SCHEDULED` | `CLOSED`).
* **Prinsip Antislop UI pada CMS:**
  * Validasi form real-time sebelum submit.
  * Feedback status simpan/hapus yang non-intrusif dan konfirmasi penghapusan melalui `<Dialog>`.
  * Isolasi penuh di `src/sections/cms/` dengan hooks sendiri (`useCmsManager.ts`).

## 4. Kriteria Penerimaan (Acceptance Criteria)
- [ ] Admin dapat melakukan operasi CRUD lengkap pada data Penjelasan Aplikasi, Jasa Sekolah, dan Paket Harga.
- [ ] Status `DRAFT` menyembunyikan item dari halaman publik, sedangkan `PUBLISHED` langsung menampilkannya.
- [ ] Seluruh komponen CMS hanya menggunakan atomic primitives dari `@/components/ui/`.
