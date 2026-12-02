# ISSUE-09: Server-Side CMS Route Hardening, Prisma 7 Verification, & Repository Hygiene

**Label:** `epic:security-hardening`, `priority:high`, `autonomous-scope:cms-auth-infra`  
**Penanggung Jawab:** Security / Full-Stack Engineer  

## 1. Konteks & Latar Belakang
Berdasarkan hasil audit repositori `cybertank378/aksaventra-promo`, implementasi Hexagonal Architecture, Atomic UI, serta modul `catalog` dan `inquiry` telah terbentuk secara utuh. Namun, sebelum rilis produksi, diperlukan penguatan keamanan pada rute `/cms` di sisi server agar tidak hanya mengandalkan pengecekan state di sisi klien, verifikasi eksekusi Prisma 7 beserta skrip *seeding*, serta perapihan aset dokumentasi di root direktori.

## 2. Tujuan Pembuatan
Memastikan proteksi akses CMS tervalidasi secara kriptografis di level *Server Component / Middleware* sesuai ISO/IEC 27001 Annex A.5.15 & A.8.5, memverifikasi kesiapan Prisma 7, dan merapikan struktur root repositori.

## 3. Kebutuhan Teknis
* **Hardening Autentikasi CMS di Sisi Server (`ISO 27001 Annex A.5.15` & `A.8.5`):**
  * Audit `src/app/cms/page.tsx`, `src/core/auth/cms-session-manager.ts`, dan `src/core/auth/csrf-guard.ts`.
  * Pastikan `src/app/cms/page.tsx` memverifikasi cookie sesi HMAC-SHA256 secara langsung di sisi server (*Server Component* atau `proxy.ts`/`middleware.ts`) sebelum merender atau mengirimkan data sensitif (seperti daftar inbox `SchoolInquiry`) ke klien.
  * Pastikan seluruh endpoint mutasi (`POST`, `PUT`, `DELETE`) pada `/api/catalog` dan `/api/inquiry` menolak permintaan tanpa sesi valid (`401 Unauthorized`) maupun pelanggaran CSRF (`403 Forbidden`).
* **Verifikasi Prisma 7 & Seeding (`prisma.config.ts` & `prisma/run-seed.mjs`):**
  * Pastikan konfigurasi adapter Prisma 7 pada `src/core/services/prisma-service.ts`, `prisma/schema.prisma`, dan `prisma/run-seed.mjs` sinkron dan berjalan bersih saat `npx prisma generate` serta proses *seeding* dijalankan.
* **Perapihan Struktur Root (`Repository Hygiene`):**
  * Pindahkan `mockup-aksaventra.png` dari root direktori ke `docs/assets/mockup-aksaventra.png` agar root repositori hanya berisi file konfigurasi dan dokumentasi tata kelola utama.

## 4. Kriteria Penerimaan (Acceptance Criteria)
- [x] Akses langsung ke `/cms` tanpa cookie sesi valid tidak pernah merender data sensitif maupun state dashboard terproteksi di HTML/RSC payload.
- [x] Unit test keamanan di `src/core/auth/cms-session-manager.spec.ts` dan API route test (`src/app/api/catalog/route.spec.ts`, `src/app/api/inquiry/route.spec.ts`, `src/app/cms/page.spec.ts`) mencakup skenario manipulasi cookie, sesi kedaluwarsa, bypass CSRF, validasi Zod di boundary route, dan dekode hash Argon2id Base64 (`CMS_ADMIN_PASSWORD_HASH_B64`).
- [x] `npx prisma validate`, `npx prisma generate` (Prisma 7.10.1), dan verifikasi resolusi skrip seed (`prisma/run-seed.mjs`) berjalan tanpa error.
- [x] File `mockup-aksaventra.png` telah dipindahkan ke `docs/assets/mockup-aksaventra.png`.
- [x] `npm run lint`, `npm run typecheck`, `npx tsc -p src/e2e/tsconfig.json --noEmit`, `npm run test` (12/12 file, 68/68 Triple A tests), `npm run build`, `npm audit --audit-level=high` (0 vulnerabilities), serta Cypress E2E pada production build (`4/4` passing) lulus 100%, dan bukti pembaruan dicatat pada `SECURITY_AUDIT_EVIDENCE.md` dan `RELEASE_AUDIT_RECORD.md`.

## 5. Ringkasan Realisasi & Bukti Verifikasi (2026-12-02)
1. **Batas Autentikasi Server-Side `/cms` & Next.js 16 Proxy (`ISO 27001 Annex A.5.15`, `A.8.5`):**
   * `src/app/cms/page.tsx` dikonversi menjadi *async Server Component* (`dynamic = "force-dynamic"`) yang membaca cookie `HttpOnly` via `await cookies()` dan memverifikasi tanda tangan HMAC-SHA256 secara kriptografis melalui `getCmsSessionManager().verifySignedToken(...)`. Tanpa sesi `CMS_ADMIN` valid, server hanya merender `<CmsLoginView />` tanpa payload `CmsDashboardSection`, item `DRAFT`, maupun PII `SchoolInquiry`.
   * `src/proxy.ts` (konvensi resmi Next.js 16 pengganti `middleware.ts`) menambahkan header `Cache-Control: no-store, max-age=0`, `Pragma: no-cache`, dan `X-Robots-Tag: noindex, nofollow` pada `/cms` serta rute API, sekaligus menolak akses API terproteksi tanpa struktur cookie sesi bertanda tangan (`401 Unauthorized`).
   * `src/app/api/catalog/route.ts` dan `src/app/api/inquiry/route.ts` memvalidasi sesi `CMS_ADMIN`, Origin/CSRF (`CsrfGuard`), serta skema Zod `.strict()` pada batas Route Handler sebelum menyentuh Use Case.
2. **Remediasi Temuan Produksi `SEC-2026-04` (`HIGH` — *Closed*):**
   * Pengujian live `next start` mendeteksi bahwa `@next/env` (`dotenv-expand`) memotong nilai `$argon2id$...` pada `CMS_ADMIN_PASSWORD_HASH` yang tidak di-escape. Diperbaiki dengan menambahkan `CMS_ADMIN_PASSWORD_HASH_B64` serta helper `normalizeArgon2idHashEnv` pada `src/core/env.ts`, `.env.example`, dan `prisma/seed.ts`, beserta unit test Triple A baru dan validasi penuh Cypress E2E di server produksi lokal (`http://localhost:3101`).
3. **Verifikasi Prisma 7 & Repository Hygiene:**
   * `npx prisma validate` dan `npx prisma generate` menghasilkan Prisma Client 7.10.1 ke `src/generated/prisma` tanpa error; `prisma/run-seed.mjs` terverifikasi memuat `prisma/seed.ts` beserta alias `@` via `jiti`.
   * `mockup-aksaventra.png` dipindahkan dari root ke `docs/assets/mockup-aksaventra.png`.