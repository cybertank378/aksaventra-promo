# Catatan Rilis & Bukti Audit Perubahan (ISO/IEC 27001:2022 Annex A.8.32)

| Atribut Rilis | Detail |
| :--- | :--- |
| **Versi / Tag Rilis** | `v1.0.0-rc.2` (ISSUE-01 s.d. ISSUE-09 + RAB Pricing, Light-Mode Enterprise UI, & API `_factory` → `Controller`) |
| **Tanggal & Waktu Audit** | `2026-12-03 02:05 WIB` |
| **Target Lingkungan** | `[x] Staging / Dev Integration` \| `[ ] Production (Menunggu Approval)` |
| **Branch Kerja & Target** | `feat/issue-09-hardening-enterprise-ui-controllers` → `dev` (PR `#6`) |
| **Commit SHA Terpasang** | `<diisi setelah merge PR #6 ke dev>` |
| **Commit SHA Sebelumnya (Baseline Rollback)** | `dev` pasca merge PR `#5` (`697a62d4`) |
| **Pelaksana Implementasi & Audit** | `Aksaventra Engineering / Antigravity Agent` |
| **Pemberi Persetujuan Rilis** | `[Disetujui untuk PR ke dev oleh Maintainer]` |

---

## 1. Daftar Perubahan & Pull Request Terkait

| PR / Tahap | Tiket Perubahan | Commit SHA | Ringkasan Perubahan | Status Security Review |
| :--- | :--- | :--- | :--- | :--- |
| Baseline `dev` | `ISSUE-01`, `ISSUE-02` | `ecdccf31` | Fondasi Next.js 16.4.6, TypeScript 7, TailwindCSS v4, Biome 2.6.9, Vitest 5, Cypress 16, & 23 Single Source Atomic UI Components (`src/components/ui/`) | `PASS` |
| `#1` (Merged) | `ISSUE-03` | `bfaa530d` | Bounded Context domain murni (`Money`, `ProductOverview`, `SchoolService`, `PricingPlan`, `CatalogSnapshot`) & 5 Application Use Cases pada `src/modules/catalog/` | `PASS` |
| `#2` (Merged) | `ISSUE-04`, `ISSUE-05` | `2e3fd654` | Prisma 7 (`@prisma/adapter-pg`), Argon2id + HMAC-SHA256 session & CSRF guard pada `src/core/`, penghapusan total sisa `welcome`, API `/api/auth/session` & `/api/catalog`, serta 49 Triple A unit test | `PASS` |
| `#3` (Merged) | `ISSUE-06`, `ISSUE-07`, `ISSUE-08` | `20575149` | Modul otonom `src/modules/inquiry/` + `/api/inquiry`, Section Promosi `/`, Section CMS `/cms`, Cypress E2E (`src/e2e/tests/app.cy.ts`), & `RELEASE_AUDIT_RECORD.md` | `PASS` |
| `#4` (Merged) | `HARDENING-AUDIT` | `6d20f137` | Defense-in-depth RBAC Use Case `catalog` & `inquiry`, `InquiryAuditLoggerPort` + aturan transisi status `CLOSED`, kepatuhan penuh `ANTISLOP_GUIDE.md`, 59/59 unit test + 4/4 Cypress E2E Triple A, & `SECURITY_AUDIT_EVIDENCE.md` | `PASS` |
| `#5` (Merged) | `PRISMA-ENV-SSR` | `697a62d4` | Pemuatan `.env` pada Prisma 7 (`process.loadEnvFile`), runner seed `prisma/run-seed.mjs`, dev-only `ResilientDevCatalogAdapter`/`ResilientDevInquiryAdapter` (fail-closed di prod), & penanganan error SSR `HomePage` | `PASS` |
| `#6` (Open) | `ISSUE-09`, `RAB-PRICING`, `ENTERPRISE-UI`, `API-FACTORY-CONTROLLER` | `<pending-merge>` | Verifikasi HMAC-SHA256 sisi server pada `src/app/cms/page.tsx`, Next.js 16 `src/proxy.ts` (`no-store`/`noindex` + guard API `401`), pola `route.ts` → `_factory` → `Controller` (`BaseController`) dengan validasi Zod `.strict()`, remediasi `SEC-2026-04` (`CMS_ADMIN_PASSWORD_HASH_B64`), penyelarasan harga & benefit 4 paket RAB resmi, perombakan Modern Light-Mode Enterprise UI publik (Bento Grid, Segmented Tabs, 3-col Pricing, Zero Native HTML), `npx prisma generate` 7.10.1, pemindahan `mockup-aksaventra.png` → `docs/assets/mockup-aksaventra.png`, **70/70** unit test + **4/4** Cypress E2E pada production build | `PASS` |

---

## 2. Matriks Kepatuhan & Bukti Pipeline

- **Kontrol ISO/IEC 27001:2022 Terkait:** `Annex A.5.15`, `A.5.17`, `A.8.5`, `A.8.8`, `A.8.12`, `A.8.15`, `A.8.24`, `A.8.25`, `A.8.28`, `A.8.29`, `A.8.31`, `A.8.32`
- **Log Bukti Audit Teknis Rinci:** Lihat [`SECURITY_AUDIT_EVIDENCE.md`](./SECURITY_AUDIT_EVIDENCE.md)
- **Referensi Verifikasi Lokal Terisolasi:** Eksekusi penuh pada branch `feat/issue-09-hardening-enterprise-ui-controllers` (2026-12-03) menggunakan production build lokal (`npx next start -p 3101`) tanpa menyentuh database maupun secret produksi.

| Jenis Pemeriksaan | Kontrol | Status | Catatan / Referensi Bukti |
| :--- | :--- | :--- | :--- |
| Static Analysis & Type Safety | `A.8.28` | `PASS` | `npm run typecheck` (`0` error), `npx tsc -p src/e2e/tsconfig.json --noEmit` (`0` error), `npm run lint` (`biome check .`, 175 file, `0` error, `0` warning) |
| Hexagonal Isolation & Zero Native HTML | `A.8.25`, `A.8.28` | `PASS` | Pola seragam `route.ts` → `_factory` → `Controller` → `UseCase`, `0` tag HTML native di luar `src/components/ui/`, `0` cross-import (`catalog` ↔ `inquiry`, `promotion` ↔ `cms`, `modules` → `sections/app`), `0` barrel `index.ts`, `0` sisa referensi `welcome` |
| Antislop UI & WCAG AA Accessibility | `ANTISLOP_GUIDE.md` | `PASS` | Modern Light-Mode Enterprise UI (`#FFFFFF`/`#F8FAFC`/`#0F172A`/`#475569`/`#4F46E5`/`#059669`), font `Poppins` offline-safe, kontras teks `6.29:1` s.d. `17.85:1` (AA Normal) & ikon non-teks `3.77:1`, tap target mobile ≥ `44x44px`, nol em-dash (`—`), Bento Grid + Segmented Filter + 3-col Pricing |
| Unit & Security Tests (Triple A) | `A.8.29` | `PASS` | `npm run test` (`vitest run`): **13/13 file, 70/70 Triple A tests passed** (mencakup SSR `/cms` & `src/proxy.ts`, sesi kedaluwarsa & tampering HMAC, dekode `CMS_ADMIN_PASSWORD_HASH_B64`, seluruh API route `/api/auth/session`, `/api/catalog`, `/api/inquiry` via `_factory` → `Controller`, RBAC Use Case `CMS_ADMIN`, transisi ilegal `CLOSED -> NEW`, `InquiryAuditLoggerPort` bebas PII, sanitasi XSS, mass assignment, Argon2id/CSRF, dan adapter Prisma) |
| Production-Build E2E & SSR Zero-Leak Proof | `A.8.29`, `A.5.15` | `PASS` | Live `next start -p 3101`: `GET /cms` tanpa sesi mengembalikan `200`, `Cache-Control: no-store, max-age=0`, `X-Robots-Tag: noindex, nofollow`, `HAS_LOGIN_VIEW: true`, `LEAKS_WORKSPACE: false`, `LEAKS_INQUIRY_PII: false`, `LEAKS_DRAFT_ITEM: false`; `/api/inquiry` & `/api/catalog?scope=admin` mengembalikan `401`. `npx cypress run --config baseUrl=http://localhost:3101`: **4/4 Triple A E2E tests passed** (`src/e2e/tests/app.cy.ts`, 0 gagal, 0 screenshots) |
| Access Control, Auth & Cryptography | `A.5.15`, `A.5.17`, `A.8.5`, `A.8.24` | `PASS` | Verifikasi HMAC-SHA256 sisi server pada `/cms`, Next.js 16 `src/proxy.ts`, cookie `HttpOnly` + `SameSite=Strict` + `Secure` (prod), Argon2id (`raw: false`, mendukung `CMS_ADMIN_PASSWORD_HASH_B64`), Same-Origin + double-submit CSRF (`x-csrf-token`), validasi Zod `.strict()` di Route Handler, serta RBAC `CMS_ADMIN` di lapisan Use Case |
| Prisma 7 & Seed Integrity | `A.8.25`, `A.8.28` | `PASS` | `npx prisma validate` (`PASS`), `npx prisma generate` (Prisma Client 7.10.1 ke `src/generated/prisma`, `PASS`), `prisma/run-seed.mjs` terverifikasi melalui `jiti` dengan pemuatan `.env` Node 24 |
| Audit Trail, PII & Repository Hygiene | `A.8.12`, `A.8.15`, `A.8.32` | `PASS` | Mutasi katalog (`CMS_CATALOG_AUDIT`) & siklus inquiry (`SCHOOL_INQUIRY_AUDIT`) dicatat dalam log terstruktur tanpa PII/kredensial; `/cms` bertanda `noindex, nofollow` + `no-store`; `mockup-aksaventra.png` dipindahkan ke `docs/assets/mockup-aksaventra.png` |
| Dependency & CVE Audit | `A.8.8` | `PASS` | `npm audit --audit-level=high` → **0 vulnerabilities** (`overrides.effect: ^3.22.5` aktif) |
| Environment & Secret Isolation | `A.8.31` | `PASS` | Pembacaan `process.env` terpusat di `src/core/env.ts`, `0` secret `NEXT_PUBLIC_*`, fallback dev/demo & resilient DB fallback dikunci ketat hanya untuk `NODE_ENV !== "production"` |
| Production Build Integrity | `A.8.25` | `PASS` | `npm run build` (`next build` Next.js 16.4.6 Turbopack) sukses mengompilasi `ƒ Proxy (Middleware)` serta rute `/`, `/cms`, `/api/auth/session`, `/api/catalog`, dan `/api/inquiry` |

---

## 3. Verifikasi Pasca-Rilis & Prosedur Rollback

- **Checklist Smoke Test Saat Deployment ke Staging / Production:**
  - [ ] Variabel lingkungan produksi telah terpasang aman di secret manager (`DATABASE_URL`, `CMS_SESSION_SECRET` ≥ 32 karakter, `CMS_ADMIN_EMAIL`, serta `CMS_ADMIN_PASSWORD_HASH_B64` [disarankan] atau `CMS_ADMIN_PASSWORD_HASH` format `$argon2id$...` dengan `$` ter-escape jika menggunakan `.env`)
  - [ ] Health check aplikasi (`/`, `/cms`) & koneksi PostgreSQL + migrasi Prisma (`npx prisma migrate deploy`) berjalan normal
  - [ ] Uji akses `/cms` tanpa cookie sesi mengembalikan halaman login saja (`Cache-Control: no-store, max-age=0`, `X-Robots-Tag: noindex, nofollow`, nol payload `SchoolInquiry`/item `DRAFT`), dan endpoint terproteksi (`GET /api/catalog?scope=admin`, `GET /api/inquiry`, `POST /api/catalog`) mengembalikan `401`/`403`
  - [ ] Verifikasi HTTP security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`) aktif pada reverse proxy / server produksi
  - [ ] Tidak ada lonjakan error 5xx atau kebocoran stack trace pada log produksi
- **Prosedur Rollback Darurat:**
  1. Hentikan/batalkan rilis `v1.0.0-rc.2` dan arahkan kembali deployment ke baseline stabil `6d20f137` (branch `dev` PR `#4` merged) atau `697a62d4` (PR `#5`).
  2. Apabila skema database perlu dikembalikan, jalankan skrip rollback SQL teruji pada staging terlebih dahulu sebelum produksi (catatan: tidak ada perubahan breaking schema pada `ISSUE-09`).
  3. Verifikasi halaman publik `/`, `/cms`, dan API `/api/catalog` kembali normal, lalu catat insiden/rollback ke dalam log perubahan untuk evaluasi akar masalah sebelum rilis ulang.
