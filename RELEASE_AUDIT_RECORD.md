# Catatan Rilis & Bukti Audit Perubahan (ISO/IEC 27001:2022 Annex A.8.32)

| Atribut Rilis | Detail |
| :--- | :--- |
| **Versi / Tag Rilis** | `v1.0.0-rc.1` (ISSUE-01 s.d. ISSUE-08 + Hardening Audit Complete) |
| **Tanggal & Waktu Audit** | `2026-12-01 09:19 WIB` |
| **Target Lingkungan** | `[x] Staging / Dev Integration` \| `[ ] Production (Menunggu Approval)` |
| **Branch Kerja & Target** | `chore/iso27001-antislop-hardening-audit` → `dev` (PR `#4`) |
| **Commit SHA Terpasang** | `<diisi setelah approval merge PR #4>` |
| **Commit SHA Sebelumnya (Baseline Rollback)** | `205751495ad1ff9006d1446b12e03e7799049ae9` |
| **Pelaksana Implementasi & Audit** | `Aksaventra Engineering / Antigravity Agent` |
| **Pemberi Persetujuan Rilis** | `[Menunggu persetujuan Human-in-the-Loop / Maintainer]` |

---

## 1. Daftar Perubahan & Pull Request Terkait

| PR / Tahap | Tiket Perubahan | Commit SHA | Ringkasan Perubahan | Status Security Review |
| :--- | :--- | :--- | :--- | :--- |
| Baseline `dev` | `ISSUE-01`, `ISSUE-02` | `ecdccf31` | Fondasi Next.js 16.4.6, TypeScript 7, TailwindCSS v4, Biome 2.6.9, Vitest 5, Cypress 16, & 23 Single Source Atomic UI Components (`src/components/ui/`) | `PASS` |
| `#1` (Merged) | `ISSUE-03` | `bfaa530d` | Bounded Context domain murni (`Money`, `ProductOverview`, `SchoolService`, `PricingPlan`, `CatalogSnapshot`) & 5 Application Use Cases pada `src/modules/catalog/` | `PASS` |
| `#2` (Merged) | `ISSUE-04`, `ISSUE-05` | `2e3fd654` | Prisma 7 (`@prisma/adapter-pg`), Argon2id + HMAC-SHA256 session & CSRF guard pada `src/core/`, penghapusan total sisa `welcome`, API `/api/auth/session` & `/api/catalog`, serta 49 Triple A unit test | `PASS` |
| `#3` (Merged) | `ISSUE-06`, `ISSUE-07`, `ISSUE-08` | `20575149` | Modul otonom `src/modules/inquiry/` + `/api/inquiry`, Section Promosi `/`, Section CMS `/cms`, Cypress E2E (`src/e2e/tests/app.cy.ts`), & `RELEASE_AUDIT_RECORD.md` | `PASS` |
| PR `#4` (Open) | `HARDENING-AUDIT` | `<pending-merge>` | Defense-in-depth RBAC Use Case `catalog` & `inquiry`, `InquiryAuditLoggerPort` + aturan transisi status `CLOSED`, kepatuhan penuh `ANTISLOP_GUIDE.md` (`Poppins`, 44px mobile tap targets, mobile nav, 16/16 WCAG AA), 59/59 unit test + 4/4 Cypress E2E Triple A, & bukti audit `SECURITY_AUDIT_EVIDENCE.md` | `PASS` |

---

## 2. Matriks Kepatuhan & Bukti Pipeline

- **Kontrol ISO/IEC 27001:2022 Terkait:** `Annex A.5.15`, `A.5.17`, `A.8.5`, `A.8.8`, `A.8.12`, `A.8.15`, `A.8.24`, `A.8.25`, `A.8.28`, `A.8.29`, `A.8.31`, `A.8.32`
- **Log Bukti Audit Teknis Rinci:** Lihat [`SECURITY_AUDIT_EVIDENCE.md`](./SECURITY_AUDIT_EVIDENCE.md)
- **Referensi Verifikasi Lokal Terisolasi:** Eksekusi penuh pada branch `feat/issue-06-07-08-promotion-cms-e2e` (2026-12-01) tanpa menyentuh database maupun secret produksi.

| Jenis Pemeriksaan | Kontrol | Status | Catatan / Referensi Bukti |
| :--- | :--- | :--- | :--- |
| Static Analysis & Type Safety | `A.8.28` | `PASS` | `npm run typecheck` (`0` error), `npx tsc -p src/e2e/tsconfig.json --noEmit` (`0` error), `npm run lint` (`biome check .`, 161 file, `0` error, `0` warning) |
| Hexagonal Isolation & Zero Native HTML | `A.8.25`, `A.8.28` | `PASS` | `0` tag HTML native di luar `src/components/ui/`, `0` cross-import (`catalog` ↔ `inquiry`, `promotion` ↔ `cms`, `modules` → `sections/app`), `0` barrel `index.ts`, `0` sisa referensi `welcome` |
| Antislop UI & WCAG AA Accessibility | `ANTISLOP_GUIDE.md` | `PASS` | Font `Poppins` (`next/font/google`), 16/16 pasangan warna lulus WCAG AA (`5.48:1` s.d. `17.85:1`), tap target mobile ≥ `44x44px`, menu seluler aksesibel, nol em-dash (`—`), nol statistik tanpa sumber |
| Unit & Authorization Tests (Triple A) | `A.8.29` | `PASS` | `npm run test` (`vitest run`): **10/10 file, 59/59 Triple A tests passed** (mencakup skenario positif & negatif RBAC Use Case `CMS_ADMIN`, transisi status ilegal `CLOSED -> NEW`, `InquiryAuditLoggerPort` bebas PII, sanitasi XSS, mass assignment, Argon2id/CSRF, dan adapter Prisma) |
| End-to-End Integration & Security Headers | `A.8.29` | `PASS` | `npx cypress run --config baseUrl=http://localhost:3100`: **4/4 Triple A E2E tests passed** (`src/e2e/tests/app.cy.ts`, 0 gagal, 0 flaky — memverifikasi CSP/X-Frame-Options/nosniff/Referrer-Policy, penolakan `401`/`403` tanpa sesi, login negatif `/cms`, alur pengunjung `/` + mobile nav `390x844` tanpa horizontal overflow, tambah jasa `PUBLISHED` → tampil di `/` → toggle `DRAFT` → hilang dari `/`, Inbox Inquiry, Audit Trail, & Delete Dialog) |
| Access Control, Auth & Cryptography | `A.5.15`, `A.5.17`, `A.8.5`, `A.8.24` | `PASS` | Autentikasi `/cms` & seluruh mutasi server-side memakai cookie `HttpOnly` + `SameSite=Strict` + `Secure` (prod), HMAC-SHA256, Argon2id (`raw: false`), Same-Origin + double-submit CSRF (`x-csrf-token`), serta RBAC `CMS_ADMIN` di lapisan Use Case |
| Audit Trail & PII Hygiene | `A.8.12`, `A.8.15` | `PASS` | Mutasi katalog (`CMS_CATALOG_AUDIT`) & siklus inquiry (`SCHOOL_INQUIRY_AUDIT`) dicatat dalam log terstruktur tanpa PII/kredensial; `/cms` bertanda `robots: noindex, nofollow` |
| Dependency & CVE Audit | `A.8.8` | `PASS` | `npm audit --audit-level=high` → **0 vulnerabilities** (`overrides.effect: ^3.22.5` aktif) |
| Environment & Secret Isolation | `A.8.31` | `PASS` | Pembacaan `process.env` terpusat di `src/core/env.ts`, `0` secret `NEXT_PUBLIC_*`, fallback dev/demo dikunci ketat hanya untuk `NODE_ENV !== "production"` |
| Production Build Integrity | `A.8.25` | `PASS` | `npm run build` (`next build` Turbopack) sukses mengompilasi rute `/`, `/cms`, `/api/auth/session`, `/api/catalog`, dan `/api/inquiry` |

---

## 3. Verifikasi Pasca-Rilis & Prosedur Rollback

- **Checklist Smoke Test Saat Deployment ke Staging / Production:**
  - [ ] Variabel lingkungan produksi telah terpasang aman di secret manager (`DATABASE_URL`, `CMS_SESSION_SECRET` ≥ 32 karakter, `CMS_ADMIN_EMAIL`, `CMS_ADMIN_PASSWORD_HASH` format `$argon2id$...`)
  - [ ] Health check aplikasi (`/`, `/cms`) & koneksi PostgreSQL + migrasi Prisma (`npx prisma migrate deploy`) berjalan normal
  - [ ] Uji akses endpoint terproteksi tanpa cookie sesi (`GET /api/catalog?scope=admin`, `GET /api/inquiry`, `POST /api/catalog`) mengembalikan `401`/`403`
  - [ ] Verifikasi HTTP security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`) aktif pada reverse proxy / server produksi
  - [ ] Tidak ada lonjakan error 5xx atau kebocoran stack trace pada log produksi
- **Prosedur Rollback Darurat:**
  1. Hentikan/batalkan rilis `v1.0.0-rc.1` dan arahkan kembali deployment ke baseline stabil `205751495ad1ff9006d1446b12e03e7799049ae9` (branch `dev` PR `#3`).
  2. Apabila skema database perlu dikembalikan, jalankan skrip rollback SQL teruji pada staging terlebih dahulu sebelum produksi (catatan: tidak ada perubahan breaking schema pada PR `#3` karena tabel `SchoolInquiryRecord` sudah tersedia sejak PR `#2`).
  3. Verifikasi halaman publik `/` dan API `/api/catalog` kembali normal, lalu catat insiden/rollback ke dalam log perubahan untuk evaluasi akar masalah sebelum rilis ulang.
