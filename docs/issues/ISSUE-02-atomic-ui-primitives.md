# ISSUE-02: Single Source Atomic Components & Zero Native HTML Enforcement

**Label:** `epic:design-system`, `priority:high`, `autonomous-scope:components/ui`  
**Penanggung Jawab:** UI/UX Engineer  

## 1. Konteks & Latar Belakang
Untuk menjaga konsistensi **Antislop UI** dan **Modern UI** di seluruh halaman promosi Aksaventra (Hero, Katalog Jasa Sekolah, Tabel Perbandingan Harga, dan Dashboard CMS), seluruh antarmuka harus dibangun dari satu sumber komponen atomik yang terpusat. Penggunaan elemen HTML mentah (*native HTML tags*) di luar `src/components/ui/` dilarang keras agar seluruh perilaku aksesibilitas, tata letak, dan token desain terkontrol di satu tempat.

## 2. Tujuan Pembuatan
Membangun pustaka komponen atomik lengkap berbasis `shadcn/ui` dan TailwindCSS v4 di `src/components/ui/` yang membungkus seluruh elemen tata letak, tipografi, dan form.

## 3. Kebutuhan Teknis
* **Layout & Typography Primitives (Pengganti `<div>`, `<span>`, `<section>`, `<p>`, `<h1>`-`<h6>`):**
  * `box.tsx` (`<Box>`), `flex.tsx` (`<Flex>`), `grid.tsx` (`<Grid>`), `container.tsx` (`<Container>`), dan `typography.tsx` (`<Typography variant="h1|h2|body|caption">`).
* **Interactive & CMS Form Primitives:**
  * `button.tsx`, `card.tsx`, `input.tsx`, `textarea.tsx`, `label.tsx`, `badge.tsx`, `dialog.tsx`, `table.tsx`, `switch.tsx`, dan `skeleton.tsx`.
* **Standar Antislop UI:**
  * Wajib menyertakan state `Skeleton` dengan dimensi presisi untuk mencegah *Cumulative Layout Shift* (CLS).
  * Kontras warna memenuhi standar WCAG AA dengan palet modern (Slate, Indigo, Emerald).

## 4. Kriteria Penerimaan (Acceptance Criteria)
- [ ] Seluruh komponen berada di `src/components/ui/` tanpa barrel file (`index.ts`).
- [ ] Pemeriksaan statis memastikan tidak ada tag HTML native (`<div`, `<button`, `<input`, `<span`, `<p`, `<h1`) yang digunakan di direktori `src/sections/` dan `src/app/`.
