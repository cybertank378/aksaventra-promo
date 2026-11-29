# ISSUE-05: Triple A (Arrange-Act-Assert) Positive & Negative Unit Testing

**Label:** `epic:quality-assurance`, `priority:high`, `autonomous-scope:modules/**/tests`  
**Penanggung Jawab:** QA / SDET Engineer  

## 1. Konteks & Latar Belakang
Setiap logika bisnis pengelolaan harga, validasi layanan sekolah, dan pemfilteran status konten CMS harus dijamin kebenarannya secara otomatis. Pengujian wajib mengikuti pola eksplisit **Triple A (`// Arrange`, `// Act`, `// Assert`)** dengan mencakup skenario **Positif** maupun **Negatif**.

## 2. Tujuan Pembuatan
Membuat rangkaian unit test menggunakan Vitest untuk seluruh *Use Cases*, *Domain Entities*, dan *Adapters* pada modul otonom `catalog` dan `inquiry`.

## 3. Kebutuhan Teknis
* **Struktur Komentar Wajib di Setiap Test Block:**
  ```typescript
  it('should create a new school service pricing plan when input is valid', async () => {
    // Arrange
    ...
    // Act
    ...
    // Assert
    ...
  });
  ```
* **Skenario Positif (Minimal):**
  * Berhasil menambahkan layanan sekolah baru dengan status `PUBLISHED`.
  * Berhasil memfilter katalog publik sehingga item `DRAFT` tidak bocor ke halaman promosi.
  * Berhasil memperbarui nominal harga paket Aksaventra.
* **Skenario Negatif (Minimal):**
  * Gagal membuat paket harga jika nominal harga bernilai negatif (`< 0`).
  * Gagal menyimpan jasa sekolah jika judul kosong atau kategori di luar enum yang diizinkan.
  * Menangani error dengan anggun (*graceful error*) ketika adapter repository melempar kegagalan koneksi.

## 4. Kriteria Penerimaan (Acceptance Criteria)
- [ ] `npm run test` menjalankan seluruh suite Vitest dan lulus 100%.
- [ ] Setiap file test memiliki pemisahan blok `// Arrange`, `// Act`, dan `// Assert` yang jelas untuk kasus positif dan negatif.
