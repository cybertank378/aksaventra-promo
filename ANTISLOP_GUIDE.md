# ANTISLOP WORKFLOW GUIDE

Panduan ini mengatur penggunaan `antislop-ai` bersama `DESIGN.md` agar hasil UI, salinan teks, dan kode tetap konsisten, ringkas, dan bebas pola generik.

## 1. Mode Kerja
- **Mode `During`:** Digunakan saat menyusun komponen atau fitur baru. Mengacu pada token warna (`Slate`, `Indigo`, `Emerald`), font `Poppins`, dan komponen Atomic di `DESIGN.md`, lalu ditutup dengan laporan *Delivery Gate*.
- **Mode `After`:** Digunakan untuk mengaudit halaman, teks, atau komponen yang sudah ada. Menampilkan daftar temuan bernomor dan menunggu persetujuan sebelum perubahan diterapkan.

## 2. Pemetaan Sub-Skill
- **`/antislop-ui`:** Memeriksa konsistensi visual, hierarki informasi, dan kepatuhan pada `DESIGN.md`.
- **`/antislop-layoutmobile`:** Memeriksa *mobile-first reflow*, *overflow* horizontal, jarak antar elemen, dan ukuran area sentuh minimal `44x44px`.
- **`/antislop-human`:** Memeriksa kejelasan interaksi, navigasi keyboard (`focus-visible`), serta label aksesibilitas.
- **`/antislop-copywriting`:** Membersihkan kalimat klise, bahasa pemasaran berlebihan, dan instruksi pop-up yang tidak perlu.
- **`/antislop-code`:** Meninjau kebersihan struktur kode agar sesuai dengan batasan arsitektur proyek.

## 3. Checklist Sebelum Selesai
- [ ] Komponen asinkron memiliki `Skeleton` dengan proporsi ukuran yang sesuai untuk mencegah pergeseran tata letak.
- [ ] Transisi hanya memakai properti ringan (`opacity`, `transform`, `colors`) dengan durasi singkat.
- [ ] Elemen interaktif dan form memakai komponen Atomic (`<Button>`, `<Input>`, `<FormField>`, `<Card>`, `<Box>`) sesuai `DESIGN.md`.
- [ ] Tidak ada pop-up otomatis atau elemen dekoratif yang mengganggu alur utama.