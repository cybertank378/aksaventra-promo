# TESTING STRATEGY — CATALOG & INQUIRY MODULES

Dokumen ini menetapkan standar pengujian untuk modul `catalog` dan `inquiry` agar setiap perubahan perilaku, aturan bisnis, validasi input, dan batas otorisasi terverifikasi secara deterministik sebelum masuk ke integrasi atau rilis.

## 1. Alur Kerja Red-Green-Refactor
Setiap fitur baru, perbaikan bug, atau *hardening* keamanan pada modul `catalog` dan `inquiry` mengikuti siklus tiga tahap:

1. **Red (Tulis Skenario Uji Gagal Terlebih Dahulu):**
   - Tulis test kasus yang mendefinisikan perilaku yang diharapkan (termasuk kasus gagal/ditolak seperti input tidak valid, transisi status ilegal, atau akses tidak berizin).
   - Jalankan test suite dan pastikan test gagal karena perilaku atau validasi belum diimplementasikan.
2. **Green (Implementasi Minimum yang Lulus Uji):**
   - Tulis kode minimum yang paling sederhana pada `domain`, `application`, atau `infrastructure` agar seluruh test kasus lulus.
   - Hindari menambahkan abstraksi atau logika spekulatif di luar kebutuhan test saat ini.
3. **Refactor (Rapikan Struktur Tanpa Mengubah Perilaku):**
   - Rapikan duplikasi, perjelas penamaan, periksa batas layer Hexagonal (`domain` -> `application` -> `infrastructure`), dan pastikan tipe TypeScript tetap ketat.
   - Jalankan kembali seluruh test dan pengecekan tipe/lint untuk memastikan status tetap hijau.

## 2. Pola Struktur Pengujian: Arrange-Act-Assert (AAA)
Setiap test kasus disusun secara eksplisit ke dalam tiga blok agar mudah dibaca dan diaudit:

- **Arrange:** Siapkan data uji bertipe eksplisit, *value object* (`Money`, `InquiryStatus`), *input* DTO, dan *fake/mock adapter* yang mengimplementasikan port (`CatalogRepositoryPort`, `InquiryRepositoryPort`, `AuditLoggerPort`).
- **Act:** Panggil *use case*, fungsi domain, atau metode *adapter* tunggal yang sedang diuji.
- **Assert:** Verifikasi nilai kembalian, *error* domain/validasi yang dilempar, perubahan status data, serta pemanggilan port (misalnya pencatatan ke `AuditLoggerPort` saat mutasi penting terjadi).

## 3. Batasan Tipe Ketat & Larangan `any`
- **Dilarang `any`:** Dilarang menggunakan tipe `any`, `as any`, `@ts-ignore`, atau `@ts-nocheck` pada file test maupun file helper pengujian.
- **Gunakan Tipe Eksplisit & Kontrak Port:** Definisikan tipe input/output eksplisit, *factory* helper bertipe, atau *fake* yang mengimplementasikan interface port secara penuh.
- **Hindari Mutasi Global Bocor Antar-Test:** Reset *state* di dalam *in-memory adapter* atau *mock* pada setiap test agar urutan eksekusi tidak saling memengaruhi.

## 4. Cakupan Pengujian per Layer & Kontrol Keamanan (`Annex A.8.29`)

### Modul `catalog`
- **Domain (`ProductOverview`, `SchoolService`, `PricingPlan`, `Money`):**
  - Validasi *value object* `Money` (penolakan nilai negatif/tidak valid, pembulatan/format mata uang, penjumlahan/perbandingan sesuai aturan domain).
  - Aturan kelayakan paket harga (`PricingPlan`) dan layanan sekolah (`SchoolService`).
- **Application (`CreateCatalogItemUseCase`, `GetPublicCatalogUseCase`):**
  - `GetPublicCatalogUseCase` hanya mengembalikan item katalog publik yang aktif/valid sesuai aturan visibilitas.
  - `CreateCatalogItemUseCase` menolak input tidak lengkap/tidak valid, memverifikasi hak akses/peran yang diizinkan, memetakan field eksplisit, dan mencatat aktivitas ke `AuditLoggerPort`.
- **Infrastructure (`InMemoryCatalogAdapter`, `LocalStorageCatalogAdapter`, `PrismaCatalogAdapter`, `HttpCatalogAdapter`):**
  - Kontrak penyimpanan/pembacaan konsisten terhadap `CatalogRepositoryPort` tanpa memaparkan data internal yang tidak semestinya.

### Modul `inquiry`
- **Domain (`SchoolInquiry`, `InquiryStatus`):**
  - Validasi pembuatan pengajuan sekolah (`SchoolInquiry`) dan aturan transisi status (`InquiryStatus`) yang sah vs tidak sah.
- **Application (`SubmitSchoolInquiryUseCase`, `UpdateInquiryStatusUseCase`):**
  - `SubmitSchoolInquiryUseCase` menolak payload tidak valid, menetapkan status awal yang aman, dan mencatat pengiriman pengajuan ke `AuditLoggerPort`.
  - `UpdateInquiryStatusUseCase` menolak transisi status ilegal atau pembaruan tanpa otorisasi/alasan valid, serta mencatat perubahan status ke `AuditLoggerPort`.
- **Infrastructure (`InMemoryInquiryAdapter`, `PrismaInquiryAdapter`, `HttpInquiryAdapter`):**
  - Pemetaan field eksplisit saat simpan/perbarui data (mencegah *mass assignment*) dan penanganan *error* yang aman tanpa membocorkan detail internal.

## 5. Contoh Struktur Test (AAA Tanpa `any`)

```ts
import { describe, expect, it } from "vitest";
import type { AuditLoggerPort } from "@/modules/inquiry/application/ports/audit-logger.port";
import type { InquiryRepositoryPort } from "@/modules/inquiry/application/ports/inquiry-repository.port";
import { SubmitSchoolInquiryUseCase } from "@/modules/inquiry/application/use-cases/submit-school-inquiry.use-case";

interface RecordedAuditEvent {
  action: string;
  actorId: string;
}

function createFakeAuditLogger(): AuditLoggerPort & { events: RecordedAuditEvent[] } {
  const events: RecordedAuditEvent[] = [];
  return {
    events,
    async record(event: RecordedAuditEvent): Promise<void> {
      events.push(event);
    },
  };
}

describe("SubmitSchoolInquiryUseCase", () => {
  it("menolak pengajuan sekolah ketika nama sekolah kosong", async () => {
    // Arrange
    const repository: InquiryRepositoryPort = {
      async save() {
        throw new Error("save should not be called on invalid input");
      },
      async findById() {
        return null;
      },
      async listAll() {
        return [];
      },
      async updateStatus() {
        throw new Error("updateStatus should not be called on invalid input");
      },
    };
    const auditLogger = createFakeAuditLogger();
    const useCase = new SubmitSchoolInquiryUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({
      schoolName: "   ",
      contactEmail: "admin@sekolah.sch.id",
      message: "Permintaan informasi paket CBT",
    });

    // Assert
    expect(result.ok).toBe(false);
    expect(auditLogger.events).toHaveLength(0);
  });
});

6. Bukti Eksekusi untuk Audit (ISO/IEC 27001 Annex A.8.29 & A.8.32)
Simpan hasil eksekusi unit/integration test beserta commit SHA terkait pada catatan perubahan PR/rilis atau SECURITY_AUDIT_EVIDENCE.md.

Setiap perubahan pada logika validasi, transisi status, atau otorisasi wajib disertai test kasus baru yang memverifikasi jalur lolos maupun jalur penolakan.

