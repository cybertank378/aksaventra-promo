import { createSchoolInquiry, type SchoolInquiry } from "@/modules/inquiry/domain/school-inquiry";

export function createInitialInquirySeed(): readonly SchoolInquiry[] {
  return Object.freeze([
    createSchoolInquiry({
      id: "INQ-SMAN4BDG",
      schoolName: "SMAN 4 Bandung",
      contactName: "Drs. Hendra Wijaya (Wakasek Kurikulum)",
      email: "kurikulum@sman4bandung.sch.id",
      phone: "+62 812-2345-6789",
      studentCount: "600 – 1.000 siswa",
      topic: "Demo Paket Sekolah Mandiri & Portable Exam Engine",
      notes: "Rencana implementasi PAS ganjil berbasis jaringan lokal di 6 lab komputer.",
      status: "NEW",
      createdAt: "2026-04-02T07:30:00.000Z",
      updatedAt: "2026-04-02T07:30:00.000Z",
    }),
    createSchoolInquiry({
      id: "INQ-SMKTN02",
      schoolName: "SMK Teknologi Nusantara",
      contactName: "Rina Kusuma, S.Kom (Operator CBT)",
      email: "operator@smkteknusantara.sch.id",
      phone: "+62 813-9876-5432",
      studentCount: "> 1.000 siswa",
      topic: "Jasa Setup Server Ujian Lokal/Cloud Sekolah",
      notes: "Membutuhkan integrasi Moodle LMS dan pendampingan migrasi 1.200 butir soal AKM.",
      status: "DEMO_SCHEDULED",
      createdAt: "2026-04-01T14:15:00.000Z",
      updatedAt: "2026-04-02T09:00:00.000Z",
    }),
  ]);
}
