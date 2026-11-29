# PLANNING & ARCHITECTURE BLUEPRINT

## 1. Visi & Tujuan Proyek
Membangun platform promosi jasa digital dan ekosistem aplikasi sekolah **Aksaventra** yang berkinerja tinggi, modular, dan mudah dipelihara menggunakan Hexagonal Architecture (Ports and Adapters). Proyek ini memisahkan logika bisnis (Core Domain) dari detail eksternal (Next.js, database, UI Framework), sehingga menjamin otonomi penuh pada setiap module dan section yang dikelola secara independen.

## 2. Peta Jalan Pengembangan (Milestones)

```
[Minggu 1: Fondasi] ───► [Minggu 2: Core Domain & Module] ───► [Minggu 3: Admin CMS Section] ───► [Minggu 4: UI Front-End] ───► [Minggu 5: QA & Delivery]
(Setup, Hexagonal,       (Aksaventra, Jasa, Harga,            (CMS dashboard,                     (Landing Page,                 (E2E, AAA, ISO 27001
 TS, Biome, Tailwind)     Use Case, In-Memory DB)             CMS form & validation)              Atomic Component)              Security Review, Deploy)
```

- **M1: Fondasi & Standardisasi**
  - Setup Repository (Next.js 16.4.6, TypeScript 7.0.2, TailwindCSS v4, Biome, Vitest, Cypress).
  - Integrasi atomic components dasar berbasis shadcn/ui tanpa Native HTML Component.
- **M2: Core Domain & Module Katalog + Inquiry Aksaventra**
  - Implementasi Hexagonal pada module otonom `catalog` & `inquiry`.
  - Integrasi Triple A (AAA) Positive & Negative Unit Testing.
- **M3: Admin CMS & Content + Inquiry Management**
  - Pembuatan section CMS untuk Create, Read, Update, Delete (CRUD) Penjelasan Aplikasi Aksaventra, Jasa Sekolah, Paket Harga, serta Inbox & tindak lanjut `inquiry` sekolah.
  - Form validation & adapter State Management.
- **M4: UI Front-End & "Antislop" Integration**
  - Redesign interface sesuai standard modern & Antislop UI (fokus, micro-interactions, no distraction).
  - Implementasi Landing Page dan filter interaktif.
- **M5: QA, E2E, Security Audit (ISO 27001), & Launch**
  - E2E Testing dengan Cypress.
  - Final audit performa dan security compliance menggunakan skill `C:\Users\DELL\.gemini\antigravity\skills\iso27001-security-review\SKILL.md` serta pencatatan bukti audit pada `RELEASE_AUDIT_RECORD.md`.

## 3. Strategi Pengujian (Testing Strategy)
Setiap use-case dan adapter wajib lolos testing dengan metode Triple A (Arrange-Act-Assert) untuk skenario Positif & Negatif:
- **Unit & Integration Testing (Vitest)**: Memastikan business logic berjalan tanpa bergantung pada UI / DB (mocking adapter).
- **End-to-End Testing (Cypress)**: Menjamin kelancaran alur proses user dari pendaratan hingga manajemen CMS.

## 4. Otonomi Module & Section
Struktur diatur sedemikian rupa agar:
- `modules/catalog` dan `modules/inquiry` tidak memiliki ketergantungan langsung. Komunikasi antar module hanya diizinkan melalui Public Interface/Ports.
- `sections/promotion` dan `sections/cms` dilarang saling mengimpor; keduanya mengonsumsi adapter dan module masing-masing lewat custom React hooks khusus, sehingga jika salah satu section dihapus, section lain tetap berfungsi.
