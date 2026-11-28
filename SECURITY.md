# SECURITY COMPLIANCE & POLICIES (ISO/IEC 27001:2022 ALIGNED)

## 1. Standar Review Keamanan & Manajemen Perubahan Wajib
* Seluruh pengembangan dan rilis wajib melalui proses tinjauan keamanan menggunakan skill:
  `C:\Users\DELL\.gemini\antigravity\skills\iso27001-security-review\SKILL.md`
* Seluruh Pull Request wajib mematuhi template tata kelola perubahan pada `.github/pull_request_template.md` (`ISO 27001 Annex A.8.32`).
* Seluruh rilis ke Staging/Production wajib dicatat pada `RELEASE_AUDIT_RECORD.md` lengkap dengan baseline commit SHA rollback dan bukti pipeline.

## 2. Validasi di Batas Luar (Boundary Input Validation — ISO 27001 A.8.26)
Mengingat arsitektur ini menggunakan Hexagonal Architecture:
* Setiap input yang melewati **Primary Ports** (dari UI atau Request HTTP) wajib divalidasi terlebih dahulu menggunakan validation schemas (Zod/ArkType) sebelum menyentuh Use Case. Hal ini mencegah serangan injeksi dan payload berbahaya.
* Gunakan sanitasi string untuk mencegah Cross-Site Scripting (XSS) pada modul ulasan atau input deskripsi jasa/harga di CMS.

## 3. Kontrol Akses & Autentikasi CMS (ISO 27001 A.5.15 & A.8.5)
* Rute manajemen konten (`/cms` atau `/admin`) dan mutasi data (`POST`, `PUT`, `DELETE`) wajib dilindungi mekanisme otorisasi sesi yang ketat.
* State management di level adapters (seperti context) tidak boleh menyimpan kredensial atau session tokens secara raw (gunakan `HttpOnly`, `Secure`, `SameSite=Strict` Cookies).

## 4. Pencegahan CSRF & XSS pada Next.js 16.4.6 (ISO 27001 A.8.28)
* **Server Action / API Routes:** Amankan input dengan token CSRF atau verifikasi origin header pada mutasi data.
* **Rendering Policy:** Dilarang keras menggunakan `dangerouslySetInnerHTML` (ditegakkan juga melalui aturan `biome.json`).

## 5. Logging, Audit Trail, & Dependencies Audit (ISO 27001 A.8.15 & A.8.8)
* Setiap perubahan data pada CMS (tambah/ubah/hapus layanan, perubahan harga paket, atau perubahan status `DRAFT`/`PUBLISHED`) harus mencatat audit log terstruktur tanpa membocorkan PII/kredensial.
* Menjalankan audit keamanan berkala menggunakan `npm audit` dan evaluasi kepatuhan lewat skill `iso27001-security-review`.
