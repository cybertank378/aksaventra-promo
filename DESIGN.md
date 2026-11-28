# DESIGN & ARCHITECTURE SPECIFICATION

## 1. Desain Arsitektur (Hexagonal / Ports & Adapters)
Modul otonom `catalog` atau `welcome` dibagi menjadi tiga layer:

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

* **Domain Layer:** Berisi cetak biru data (contoh: `ProductOverview`, `SchoolService`, `PricingPlan` entity, `Money` value object) dan aturan validasi domain. Tidak boleh mengimpor library luar selain utilitas TS standar.
* **Application / Ports Layer:** Mendefinisikan apa yang bisa dilakukan sistem (contoh: `CreateCatalogItemUseCase`, `GetPublicCatalogUseCase`) dan Interface (Ports) untuk Database atau Service eksternal (contoh: `CatalogRepositoryPort`).
* **Infrastructure Layer:** Implementasi konkret (Adapters). 
  - `InMemoryCatalogAdapter` / `LocalStorageCatalogAdapter`: Implementasi DB lokal.
  - `HttpCatalogAdapter`: Implementasi fetch ke backend api.
  - UI (Next.js page & Components) dianggap sebagai adapter terluar yang memicu use case.

## 2. Paradigma Antislop & Modern UI
* **Antislop UI:** Mencegah pergeseran tata letak yang mengganggu (Layout shifts), membatasi transisi kasar, serta meniadakan pop-up instruksi yang berlebihan. Menggunakan skeleton loading yang presisi.
* **Design Token:** Mengandalkan palette warna bertingkat dari Tailwind v4 (Slate, Indigo, Emerald) dengan kontras ramah aksesibilitas (WCAG AA).

## 3. Desain Komponen Atomic (No Native HTML)
Contoh implementasi wrapping:
- Bukannya `<div>`, gunakan `<Card className="...">` atau wrapper kustom `<Box>`.
- Bukannya `<button>`, gunakan `<Button variant="...">`.
- Bukannya `<input>`, gunakan `<Input type="..." />` yang telah terintegrasi dengan label and message validation.
