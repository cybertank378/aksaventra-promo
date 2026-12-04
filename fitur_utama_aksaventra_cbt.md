# Aksaventra CBT — Dokumentasi Fitur Utama

**Aksaventra CBT** adalah sistem ujian berbasis komputer (*Computer-Based Test*) yang dibangun menggunakan **Next.js**, **Prisma**, dan **Redis** dengan pendekatan arsitektur modular (*Clean Architecture*). Aplikasi ini dirancang untuk mendukung pelaksanaan ujian skala besar secara aman, tahan terhadap gangguan jaringan, serta terintegrasi dengan Moodle.

## 1. Manajemen Ujian & Penjadwalan

Pengelolaan siklus ujian secara menyeluruh melalui dasbor admin:

* **CRUD & Penjadwalan Ujian:** Pembuatan, pembaruan, penghapusan, serta pengaturan jadwal sesi ujian.
* **Manajemen Peserta & Grup:** Pengaturan daftar peserta ujian (*roster*) dan pembagian kelompok/grup peserta.
* **Exam Snapshot:** Pembekuan konfigurasi dan susunan soal (*snapshot*) saat ujian berlangsung guna menjaga konsistensi data.

## 2. Bank Soal & Impor Dokumen

Pengelolaan bank soal yang fleksibel dan mendukung berbagai format konten:

* **Manajemen & Pengelompokan Soal:** Pembuatan soal, penerapan aturan bisnis soal, serta pengelompokan soal secara massal.
* **Impor Massal (Excel, CSV, & Word):** Mendukung impor soal dari dokumen spreadsheet maupun Microsoft Word.
* **Dukungan Konten Kaya & Keamanan:** Mendukung rumus matematika dengan **KaTeX**, editor HTML, serta sanitasi HTML dan SVG untuk mencegah kerentanan XSS.

## 3. Pelaksanaan Ujian Siswa (Tahan Gangguan Jaringan)

Pengalaman pengerjaan ujian yang andal bagi siswa:

* **Alur Lobi & Ruang Ujian:** Siswa masuk melalui lobi ujian, melakukan verifikasi token ujian, lalu mengakses ruang pengerjaan soal.
* **Penyimpanan Lokal (Offline-First Vault):** Jawaban siswa disimpan secara lokal di peramban menggunakan **IndexedDB (Dexie)** untuk mencegah kehilangan data saat koneksi terputus.
* **Sinkronisasi Antrean & Pemulihan Jawaban:** Jawaban dikirim secara berkala dalam bentuk *batch* dan dapat dipulihkan kembali secara otomatis (*rehydration*) jika halaman dimuat ulang.
* **Timer Akurat & Penilaian Otomatis:** Penghitungan sisa waktu berbasis selisih waktu server serta kalkulasi skor otomatis saat ujian dikumpulkan.

## 4. Pengawasan Real-Time (Proctoring) & Keamanan

Sistem pengawasan langsung untuk menjaga integritas ujian:

* **Pemantauan Peserta Langsung:** Dasbor pengawas untuk memantau status pengerjaan dan aktivitas peserta secara berkala.
* **Deteksi & Evaluasi Pelanggaran:** Pencatatan pelanggaran keamanan (*security strike*) selama ujian berlangsung.
* **Tindakan Kontrol Pengawas:**
  * Mengunci dan membuka kunci pelanggaran peserta.
  * Menambah durasi waktu ujian peserta tertentu.
  * Memaksa pengumpulan jawaban (*force submit*).
  * Mereset ikatan perangkat (*device binding*) jika peserta perlu berpindah perangkat.
* **Keamanan Sesi & Token:** Pembatasan login pada satu perangkat serta rotasi token ruangan ujian secara berkala.
* **Live Chat Pengawas:** Fitur komunikasi *real-time* berbasis *streaming* antara pengawas dan sistem.

## 5. Manajemen Data Master, Ruangan & Kartu Ujian

Pengelolaan data akademik dan operasional ujian:

* **Data Akademik & Staf:** Pengelolaan data siswa, kelas, mata pelajaran, ruangan, serta pengaturan peran pengguna/staf secara massal.
* **Impor & Ekspor Data:** Dukungan impor dan ekspor data kelas maupun siswa menggunakan format CSV/Excel.
* **Pengaturan Kursi & Cetak PDF:** Penempatan kursi peserta di ruangan ujian serta pembuatan dokumen PDF otomatis untuk denah kursi ruangan dan kartu peserta ujian.

## 6. Rekapitulasi Nilai, Pengumuman & Integrasi Moodle

Fitur pelaporan, komunikasi, dan integrasi dengan sistem LMS eksternal:

* **Rekapitulasi & Hasil Ujian:** Perhitungan rekap nilai per sesi ujian lengkap dengan dukungan ekspor data.
* **Manajemen Pengumuman:** Fitur pengelolaan pengumuman internal untuk peserta maupun staf.
* **Integrasi Moodle:** Mendukung autentikasi *Single Sign-On* via *Moodle Launch Token*, *proxy* Web Service Moodle, serta sinkronisasi data otomatis melalui *webhook*.

## 7. Infrastruktur, Database & Performa

* **Fleksibilitas Database:** Mendukung perpindahan skema database antara **MariaDB** dan **PostgreSQL**.
* **Caching & Deployment:** Menggunakan **Redis** dan dilengkapi konfigurasi **Docker** siap pakai.
* **Uji Beban (Benchmark):** Tersedia skrip pengujian beban konkuren untuk memverifikasi kesiapan server menghadapi banyak peserta bersamaan.