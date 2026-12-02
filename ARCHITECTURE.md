# ARCHITECTURE RULES & DEPENDENCY BOUNDARIES

Dokumen ini menetapkan batasan struktural wajib untuk modul otonom (`catalog` dan `inquiry`) serta lapisan antarmuka pada repositori.

## 1. Struktur Layer Hexagonal
Setiap modul di bawah `src/modules/<module>/` dipisahkan ke dalam tiga lapisan:

- **`domain/`**:
  - Memuat entitas, value objects (`Money`, `InquiryStatus`), dan aturan invariant bisnis murni.
  - **Dilarang mengimpor:** React, Next.js, Prisma, HTTP client, `localStorage`, atau paket pihak ketiga non-standar.
- **`application/`**:
  - Memuat use case (`CreateCatalogItemUseCase`, `GetPublicCatalogUseCase`, `SubmitSchoolInquiryUseCase`, `UpdateInquiryStatusUseCase`) dan kontrak port (`CatalogRepositoryPort`, `InquiryRepositoryPort`, `AuditLoggerPort`).
  - Memvalidasi izin akses, status transisi, dan batas input sebelum memanggil port penyimpanan maupun pencatatan audit.
- **`infrastructure/`**:
  - Mengimplementasikan port menggunakan layanan terpusat di `src/core/` (HTTP, Storage, Prisma 7 `@prisma/adapter-pg`, Logger).
  - **Dilarang mengimpor:** Modul apa pun dari `src/sections/` atau `src/app/`.

## 2. Batasan Adapter Terluar (`src/sections/` & `src/app/`)
- Komponen UI pada `src/sections/promotion`, `src/sections/cms`, dan route pada `src/app/` bertindak sebagai adapter terluar.
- Dilarang memanggil Prisma Client secara langsung dari komponen UI atau menaruh aturan validasi domain kompleks di lapisan presentasi.
- Impor antar-modul atau antar-komponen menggunakan jalur file langsung (tanpa barrel export `index.ts` agregat).

## 3. Aturan TypeScript & Keamanan (`ISO/IEC 27001:2022`)
- Dilarang memakai `any`, `@ts-ignore`, atau `@ts-nocheck` pada kode aplikasi maupun pengujian.
- Setiap mutasi data (`create`, `update`, `delete`) wajib memetakan field eksplisit (`dto` / input tervalidasi) guna mencegah *mass assignment*.
- Peristiwa keamanan dan perubahan status penting dicatat melalui `AuditLoggerPort` tanpa menuliskan rahasia, token, atau kredensial ke log.