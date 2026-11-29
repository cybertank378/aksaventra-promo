# DESIGN & ARCHITECTURE SPECIFICATION

## 1. Desain Arsitektur (Hexagonal / Ports & Adapters)
Setiap modul otonom (`catalog` dan `inquiry`) dibagi menjadi tiga layer:

```
               ┌────────────────────────────────────────────────────────┐
               │                     INFRASTRUCTURE                     │
               │  [Adapters: UI (Components, Hooks), API, DB Mock]     │
               └───────────────────────────┬────────────────────────────┘
                                           │
                                           ▼ (Mengimplementasikan / Memanggil)
               ┌────────────────────────────────────────────────────────┐
               │                       APPLICATION                      │
               │  [Ports / Use Cases / Interfaces]                      │
               └───────────────────────────┬────────────────────────────┘
                                           │
                                           ▼ (Ketergantungan ke Dalam)
               ┌────────────────────────────────────────────────────────┐
               │                         DOMAIN                         │
               │  [Entities, Value Objects, Business Rules]             │
               └────────────────────────────────────────────────────────┘
```

* **Domain Layer:** Berisi cetak biru data (`ProductOverview`, `SchoolService`, `PricingPlan`, `Money` value object pada `catalog`; `SchoolInquiry` & `InquiryStatus` pada `inquiry`) dan aturan validasi domain murni. Tidak boleh mengimpor library luar selain utilitas TS standar.
* **Application / Ports Layer:** Mendefinisikan apa yang bisa dilakukan sistem (`CreateCatalogItemUseCase`, `GetPublicCatalogUseCase`, `SubmitSchoolInquiryUseCase`, `UpdateInquiryStatusUseCase`) dan Interface (Ports) untuk Database atau Service eksternal (`CatalogRepositoryPort`, `InquiryRepositoryPort`, `AuditLoggerPort`).
* **Infrastructure Layer:** Implementasi konkret (Adapters) yang mengonsumsi layanan singleton terpusat di `src/app/core/` (HTTP, Storage, Prisma, Logger) dan dilarang mengimpor dari `src/sections/` maupun rute/halaman `src/app/api` / `src/app/page`.
  - `InMemoryCatalogAdapter` / `LocalStorageCatalogAdapter` / `InMemoryInquiryAdapter`: Implementasi penyimpanan lokal/demo.
  - `PrismaCatalogAdapter` / `PrismaInquiryAdapter`: Implementasi PostgreSQL berbasis Prisma 7 (`@prisma/adapter-pg`).
  - `HttpCatalogAdapter` / `HttpInquiryAdapter`: Implementasi komunikasi ke API Route (`/api/catalog`, `/api/inquiry`) via `HttpClient` core.
  - UI (`src/sections/promotion`, `src/sections/cms`, & `src/app/`) dianggap sebagai adapter terluar yang memicu use case / HTTP ports.

## 2. Paradigma Antislop & Modern UI
* **Antislop UI:** Mencegah pergeseran tata letak yang mengganggu (Layout shifts), membatasi transisi kasar, serta meniadakan pop-up instruksi yang berlebihan. Menggunakan skeleton loading yang presisi.
* **Design Token:** Mengandalkan palette warna bertingkat dari Tailwind v4 (Slate, Indigo, Emerald) dengan kontras ramah aksesibilitas (WCAG AA).

## 3. Desain Komponen Atomic (No Native HTML)
Contoh implementasi wrapping:
- Bukannya `<div>`, gunakan `<Card className="...">` atau wrapper kustom `<Box>`.
- Bukannya `<button>`, gunakan `<Button variant="...">`.
- Bukannya `<input>`, gunakan `<Input type="..." />` yang telah terintegrasi dengan label and message validation.
