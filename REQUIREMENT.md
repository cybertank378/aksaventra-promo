# REQUIREMENT SPECIFICATION

## 1. Spesifikasi Teknis (Tech Stack)
* **Framework:** Next.js 16.4.6 (App Router)
* **Language:** TypeScript 7.0.2
* **Styling:** TailwindCSS v4 (melalui `@/styles/globals.css`)
* **Linter & Formatter:** Biome (menggantikan ESLint & Prettier)
* **Testing:** Vitest (Unit/Integration), Cypress (E2E)
* **Design Philosophy:** Antislop UI & Modern UI
* **Arsitektur:** Hexagonal Architecture (Domain -> Ports/Application -> Adapters/Infrastructure) dengan dua Bounded Context otonom (`catalog` & `inquiry`) dan dua UI Section otonom (`promotion` & `cms`)
* **Database & Auth Security:** Prisma 7 (`@prisma/adapter-pg` + PostgreSQL) / In-Memory demo adapter, Argon2id (`argon2`) password hashing, HMAC-SHA256 `HttpOnly` session cookies
* **Security Review Skill:** `C:\Users\DELL\.gemini\antigravity\skills\iso27001-security-review\SKILL.md`
* **Change & Release Governance:** `.github/pull_request_template.md` & `RELEASE_AUDIT_RECORD.md` (ISO/IEC 27001:2022 Annex A.8.32)

## 2. Aturan Struktur Komponen (Single Source Atomic Component & No Native HTML)
* **Zero Native HTML:** Seluruh rendering wajib memakai elemen dari UI library (`@/components/ui/...`). Dilarang menggunakan `<div>`, `<button>`, `<span>`, `<input>`, dll. secara langsung.
  * Gunakan wrapper khusus yang dikapsulasi atau custom primitives seperti `<Box>`, `<Flex>`, `<Typography>`, `<Button>`, `<Input>`, dll.
* **Single Source:** Seluruh atomic components dikelola dalam `@/components/ui/` dan berkarakter stateless serta fully accessible (accessible primitives).

## 3. Kebutuhan Fungsional (Features)
1. **Landing Page Promosi Aplikasi & Jasa Sekolah Aksaventra (Guest Front-End):**
   - Hero Section yang menarik (CTA, headline ekosistem ujian & digitalisasi sekolah).
   - Penjelasan Singkat Aplikasi Aksaventra (CBT Proctoring, Portable Exam Engine, LMS Sync).
   - Katalog Jasa Sekolah (Grid Card Jasa) yang interaktif (filter kategori, search, sort).
   - Tabel/Kartu Perbandingan Paket Harga & Lisensi Sekolah.
   - Detail Dialog Jasa & Konsultasi Sekolah.
2. **CMS/Management Area (`src/sections/cms`, Admin Back-End):**
   - Dashboard Ringkasan (Total Produk, Jasa, Paket Harga, & Prospek Inquiry Sekolah).
   - CRUD Konten Katalog (Form tambah/edit penjelasan aplikasi, jasa sekolah, dan paket harga dengan validation, pricing, dan status publikasi `DRAFT` | `PUBLISHED`).
   - Inbox & Tindak Lanjut Inquiry Sekolah (melihat permintaan demo/konsultasi dan memperbarui status `NEW` | `CONTACTED` | `DEMO_SCHEDULED` | `CLOSED`).
3. **Data Persistency:**
   - Adapter untuk penyimpanan lokal (`InMemory` / `LocalStorage` untuk demo & unit test) dan `Prisma 7` (`@prisma/adapter-pg` + PostgreSQL) yang dapat ditukar di level infrastruktur tanpa mengubah domain `catalog` maupun `inquiry`.

## 4. Kebutuhan Non-Fungsional & Standar Keamanan
* **Performance:** Skor Lighthouse min. 90 untuk Mobile dan Desktop.
* **Security & ISO 27001 Compliance:**
  - Wajib menjalankan audit dan tinjauan keamanan berbasis ISO/IEC 27001 menggunakan skill `C:\Users\DELL\.gemini\antigravity\skills\iso27001-security-review\SKILL.md` pada seluruh lapisan kode (Boundary Input Validation, Access Control CMS, Cryptographic/Session Handling, Logging & Audit Trail, serta Secure Dependency Management).
  - Setiap Pull Request wajib mengisi `.github/pull_request_template.md` dan setiap rilis wajib terdokumentasi di `RELEASE_AUDIT_RECORD.md`.
  - Clean architecture validation (Zod schema validation pada core ingress ports).
* **Robustness:** Handled states (Empty State, Loading, Error Boundary) tanpa merusak layout (Antislop - layout stabil).
