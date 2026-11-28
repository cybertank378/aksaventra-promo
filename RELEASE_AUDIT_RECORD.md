# Catatan Rilis & Bukti Audit Perubahan (ISO/IEC 27001:2022 Annex A.8.32)

| Atribut Rilis | Detail |
| :--- | :--- |
| **Versi / Tag Rilis** | `vX.Y.Z` |
| **Tanggal & Waktu Rilis** | `YYYY-MM-DD HH:MM WIB` |
| **Target Lingkungan** | `[ ] Staging` \| `[ ] Production` |
| **Commit SHA Terpasang** | `<full-40-char-commit-sha>` |
| **Commit SHA Sebelumnya (Baseline Rollback)** | `<previous-commit-sha>` |
| **Pelaksana Deployment** | `[Nama / Peran]` |
| **Pemberi Persetujuan Rilis** | `[Nama / Peran]` |

---

## 1. Daftar Perubahan & Pull Request Terkait
| PR ID | Tiket Perubahan | Commit SHA | Ringkasan Perubahan | Status Security Review |
| :--- | :--- | :--- | :--- | :--- |
| `#101` | `CHG-2026-014` | `a1b2c3d` | Validasi input Zod & cek kepemilikan data pada endpoint X | `PASS` |
| `#102` | `CHG-2026-015` | `e4f5g6h` | Pembaruan dependensi keamanan paket Y | `PASS` |

---

## 2. Matriks Kepatuhan & Bukti Pipeline
- **Kontrol ISO 27001:2022 Terkait:** `Annex A.8.8`, `A.8.25`, `A.8.28`, `A.8.29`, `A.8.31`, `A.8.32`
- **Referensi CI/CD Pipeline Run:** `[Pipeline ID / URL Artefak Log]`

| Jenis Pemeriksaan | Kontrol | Status | Catatan / Referensi Bukti |
| :--- | :--- | :--- | :--- |
| Static Analysis & Type Safety | `A.8.28` | `PASS` | Log `typecheck-lint` pada commit `<sha>` |
| Security & Authorization Tests | `A.8.29` | `PASS` | Log `test-suite` (X passed, 0 failed) |
| Dependency & CVE Audit | `A.8.8` | `PASS` | 0 kerentanan Critical/High yang belum dimitigasi |
| Environment & Secret Isolation | `A.8.31` | `PASS` | Konfigurasi produksi terpisah, 0 secret terekspos |

---

## 3. Verifikasi Pasca-Rilis & Prosedur Rollback
- **Hasil Smoke Test & Monitoring Awal:**
  - [ ] Health check aplikasi & koneksi database normal
  - [ ] Uji akses endpoint terproteksi (menolak akses tidak sah / `401`/`403`)
  - [ ] Tidak ada lonjakan error pada log produksi
- **Prosedur Rollback Darurat:**
  1. Hentikan/batalkan rilis `vX.Y.Z` dan arahkan kembali deployment ke `<previous-commit-sha>`.
  2. Jalankan rollback migrasi database (jika ada) sesuai skrip `rollback-<version>.sql`.
  3. Catat insiden/rollback ke dalam log perubahan dan lakukan evaluasi akar masalah sebelum rilis ulang.
