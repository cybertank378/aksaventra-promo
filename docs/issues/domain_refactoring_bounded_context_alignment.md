# REFACTOR.md — Domain Alignment & Bounded Context Cleanup

**Status:** `APPROVED / MANDATORY`  
**Ruang Lingkup:** Seluruh struktur direktori `src/modules/`, `src/sections/`, `src/app/api/`, dan pembaruan referensi dokumen arsitektur.  
**Prinsip Utama:** *Ubiquitous Language (DDD)*, *Hexagonal Architecture*, dan *Autonomous Bounded Contexts*.

---

## 1. Latar Belakang & Tujuan Refactoring
Pada kerangka awal proyek, terdapat nama direktori `welcome` yang merupakan sisa ilustrasi boilerplate dan tidak merepresentasikan domain bisnis **Aksaventra** (ekosistem digitalisasi sekolah, CBT, layanan IT sekolah, dan manajemen penawaran). Mempertahankan penamaan generik seperti `welcome` melanggar prinsip *Ubiquitous Language* dalam *Domain-Driven Design* (DDD) dan berisiko mencampuradukkan logika halaman depan (*presentation*) dengan *core business domain*.

**Tujuan Refactoring:**
1. Menghapus seluruh jejak modul dan section `welcome`.
2. Membentuk dua *Bounded Context* yang otonom dan relevan di `src/modules/`:
   - **`catalog`**: Mengelola profil aplikasi Aksaventra, katalog jasa sekolah, dan skema paket harga/lisensi.
   - **`inquiry`**: Mengelola permintaan demo, konsultasi kebutuhan sekolah, dan penawaran harga (*lead management*) dari pihak sekolah/yayasan.
3. Membentuk dua UI *Section* otonom di `src/sections/`:
   - **`promotion`**: Antarmuka publik (*Guest Landing Page*) yang mengonsumsi data dari `catalog` dan mengirimkan form konsultasi ke `inquiry`.
   - **`cms`**: Antarmuka admin (`/cms`) untuk melakukan operasi CRUD pada `catalog` serta memantau & menindaklanjuti daftar prospek dari `inquiry`.

---

## 2. Pemetaan Perubahan Struktur (Before vs After)

| Sebelum (`Boilerplate`) | Sesudah (`Domain Aksaventra`) | Tanggung Jawab & Batas Otonomi |
| :--- | :--- | :--- |
| `src/modules/welcome/` | *(Dihapus)* → Digantikan `src/modules/inquiry/` | Mengelola entitas `SchoolInquiry`, validasi kontak sekolah, status tindak lanjut (`NEW`, `CONTACTED`, `DEMO_SCHEDULED`, `CLOSED`). |
| *(Belum terpisah)* | `src/modules/catalog/` | Mengelola `ProductOverview` (Aksaventra CBT, Portable Engine, LMS Sync), `SchoolService`, dan `PricingPlan` (`Money` VO). |
| `src/sections/welcome/` | *(Dihapus)* → Digantikan `src/sections/promotion/` | UI publik: Hero, Penjelasan Aplikasi Aksaventra, Katalog Jasa, Perbandingan Paket Harga, dan Modal Form Inquiry Sekolah. |
| *(Belum terpisah)* | `src/sections/cms/` | UI admin: Dashboard statistik, CRUD konten `catalog`, serta tabel manajemen inbox `inquiry` sekolah. |
| `src/app/api/welcome/` | `src/app/api/catalog/` & `src/app/api/inquiry/` | Primary HTTP Adapters dengan validasi skema Zod di batas masuk (*ISO 27001 A.8.26*). |

---

## 3. Langkah Eksekusi Refactoring (CLI & Codebase)

### Langkah 1: Pembersihan Direktori Boilerplate & Pembuatan Struktur Domain Baru
Jalankan perintah PowerShell berikut pada root proyek (`aksaventra-promo`):

```powershell
# 1. Hapus sisa direktori boilerplate welcome
if (Test-Path "src/modules/welcome") { Remove-Item -Recurse -Force "src/modules/welcome" }
if (Test-Path "src/sections/welcome") { Remove-Item -Recurse -Force "src/sections/welcome" }
if (Test-Path "src/app/api/welcome") { Remove-Item -Recurse -Force "src/app/api/welcome" }

# 2. Pastikan struktur bounded context catalog & inquiry lengkap
$targetDirs = @(
  "src/modules/catalog/domain",
  "src/modules/catalog/application",
  "src/modules/catalog/infrastructure/adapters",
  "src/modules/catalog/infrastructure/tests",
  "src/modules/inquiry/domain",
  "src/modules/inquiry/application",
  "src/modules/inquiry/infrastructure/adapters",
  "src/modules/inquiry/infrastructure/tests",
  "src/sections/promotion/components",
  "src/sections/promotion/context",
  "src/sections/promotion/hooks",
  "src/sections/cms/components",
  "src/sections/cms/context",
  "src/sections/cms/hooks",
  "src/app/api/catalog",
  "src/app/api/inquiry"
)

foreach ($dir in $targetDirs) {
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
}
```

### Langkah 2: Audit & Pembersihan Impor Kode
Pastikan tidak ada satu pun file di dalam `src/` atau `cypress/` yang masih mengimpor path lama:
* **Dilarang:** `@/modules/welcome/...` atau `@/sections/welcome/...`
* **Wajib:** `@/modules/catalog/...`, `@/modules/inquiry/...`, `@/sections/promotion/...`, dan `@/sections/cms/...`

### Langkah 3: Aturan Isolasi Antar-Modul Pasca-Refactor
1. **`modules/catalog` ↔ `modules/inquiry`:** Kedua modul wajib berdiri 100% independen. Tidak boleh ada impor silang langsung di dalam layer `domain/` maupun `application/`.
2. **`sections/promotion` ↔ `sections/cms`:** Kedua section UI dilarang saling mengimpor komponen, context, maupun hooks.
3. **Zero Native HTML:** Seluruh komponen di dalam `src/sections/promotion/` dan `src/sections/cms/` wajib dibangun menggunakan *Single Source Atomic Components* dari `@/components/ui/`.

---

## 4. Kriteria Penerimaan Refactoring (Verification Checklist)
- [ ] Direktori `src/modules/welcome` dan `src/sections/welcome` sudah tidak ada di dalam repository.
- [ ] Direktori `src/modules/catalog` dan `src/modules/inquiry` masing-masing memiliki layer `domain/`, `application/`, dan `infrastructure/`.
- [ ] Unit test Triple A (`// Arrange`, `// Act`, `// Assert`) tersedia untuk skenario positif dan negatif pada kedua modul (`catalog` dan `inquiry`).
- [ ] `npm run typecheck` dan `npm run lint` (Biome) berjalan dengan status `0 errors, 0 warnings`.