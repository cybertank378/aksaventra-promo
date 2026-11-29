# ISSUE-01: Inisialisasi Fondasi Proyek, Arsitektur Hexagonal, & Biome Rules

**Label:** `epic:foundation`, `priority:critical`, `autonomous-scope:root`  
**Penanggung Jawab:** Lead Architect / DevOps  

## 1. Konteks & Latar Belakang
Website promosi untuk **Aksaventra** (ekosistem aplikasi digital sekolah yang mencakup platform *Computer-Based Testing* / CBT, integrasi LMS, *portable exam engine*, dan jasa implementasi IT pendidikan) membutuhkan arsitektur yang sangat terisolasi. Pemisahan tegas antara *Domain*, *Application*, *Infrastructure*, dan *UI Sections* wajib ditegakkan sejak baris kode pertama agar penambahan paket harga, layanan sekolah, atau fitur CMS di masa depan tidak merusak modul inti.

## 2. Tujuan Pembuatan
Menyiapkan kerangka kerja Next.js 16.4.6 dengan TypeScript 7.0.2, TailwindCSS v4, Biome linter dengan aturan ketat, serta konfigurasi Vitest dan Cypress sesuai struktur direktori proyek.

## 3. Kebutuhan Teknis
* **Konfigurasi Stack:** Next.js `16.4.6` (App Router), TypeScript `7.0.2` (`strict: true`), TailwindCSS `v4` di `src/styles/globals.css`.
* **Aturan Biome (`biome.json`):**
  * Melarang penggunaan tipe `any` (`noExplicitAny: "error"`).
  * Melarang *barrel exports* (`index.ts` re-exports) untuk menjaga *tree-shaking* dan mencegah *circular dependency* antar modul otonom.
  * Melarang `dangerouslySetInnerHTML`.
* **Isolasi Direktori:** Memastikan folder `src/modules/` (hanya `catalog` & `inquiry`) tidak boleh mengimpor file apa pun dari `src/sections/` atau `src/app/`, serta melarang cross-import antara `catalog` ↔ `inquiry` maupun `sections/promotion` ↔ `sections/cms`.
* **Governance & Template:** Menyertakan `.github/pull_request_template.md` dan `RELEASE_AUDIT_RECORD.md` di root repository.

## 4. Kriteria Penerimaan (Acceptance Criteria)
- [ ] `npm run dev` berjalan tanpa peringatan atau error kompilasi.
- [ ] `npx biome check .` lolos 100% dengan aturan anti-`any` dan anti-barrel export aktif.
- [ ] Konfigurasi `vitest.config.ts` dan `cypress.config.ts` siap mengeksekusi pengujian awal.
