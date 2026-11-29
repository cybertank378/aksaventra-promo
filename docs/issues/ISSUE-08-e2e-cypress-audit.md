# ISSUE-08: End-to-End Cypress Testing & ISO 27001 Security Review

**Label:** `epic:e2e-security-verification`, `priority:critical`, `autonomous-scope:e2e-security`  
**Penanggung Jawab:** QA / Security / Lead Developer  

## 1. Konteks & Latar Belakang
Setelah seluruh *modules* dan *sections* dibangun secara terpisah, diperlukan verifikasi integrasi menyeluruh dari sudut pandang pengguna akhir (Admin CMS dan Pengunjung Sekolah), audit isolasi arsitektur, serta tinjauan keamanan berstandar ISO/IEC 27001 sebelum rilis produksi.

## 2. Tujuan Pembuatan
Menulis skenario pengujian End-to-End pada `src/e2e/tests/app.cy.ts` dan menjalankan security review menyeluruh menggunakan skill `C:\Users\DELL\.gemini\antigravity\skills\iso27001-security-review\SKILL.md` serta melengkapi `RELEASE_AUDIT_RECORD.md`.

## 3. Kebutuhan Teknis
* **Alur E2E Cypress (`src/e2e/tests/app.cy.ts`):**
  1. Pengunjung membuka halaman utama, membaca penjelasan singkat aplikasi Aksaventra, memfilter jasa sekolah, dan melihat rincian paket harga.
  2. Admin membuka halaman `/cms`, menambahkan jasa sekolah baru (misal: *"Jasa Pendampingan Asesmen Nasional"* dengan harga Rp 1.200.000) dengan status `PUBLISHED`.
  3. Pengunjung kembali ke halaman utama dan memverifikasi bahwa jasa baru tersebut muncul secara otomatis pada katalog.
  4. Admin mengubah status jasa tersebut menjadi `DRAFT`, dan memverifikasi bahwa item hilang dari halaman publik.
* **ISO 27001 Security Review & Release Governance:**
  * Eksekusi audit keamanan mengacu pada `C:\Users\DELL\.gemini\antigravity\skills\iso27001-security-review\SKILL.md` meliputi validasi input API/CMS, proteksi akses `/cms`, pencegahan XSS/CSRF, keamanan HTTP headers, serta manajemen dependensi.
  * Melengkapi bukti verifikasi pada `.github/pull_request_template.md` dan `RELEASE_AUDIT_RECORD.md`.
* **Audit Kepatuhan Arsitektur:**
  * Verifikasi tidak ada *cross-import* ilegal antar modul (`modules/catalog` ↔ `modules/inquiry`), antar section (`sections/promotion` ↔ `sections/cms`), maupun impor dari `src/modules/` ke `src/sections/` atau `src/app/`.
  * Verifikasi tidak ada sisa direktori/referensi `welcome`, serta `npx biome check .` dan `npm run build` berjalan bersih tanpa error.

## 4. Kriteria Penerimaan (Acceptance Criteria)
- [ ] Seluruh skenario Cypress di `src/e2e/tests/app.cy.ts` lulus tanpa *flaky test*.
- [ ] Laporan hasil review dari skill `C:\Users\DELL\.gemini\antigravity\skills\iso27001-security-review\SKILL.md` lulus tanpa temuan *High/Critical*.
- [ ] `RELEASE_AUDIT_RECORD.md` terisi lengkap sesuai ISO/IEC 27001:2022 Annex A.8.32 dan `npm run build` berjalan bersih.
