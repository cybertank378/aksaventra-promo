import { z } from "zod";
import {
  INQUIRY_REQUEST_TYPES,
  INQUIRY_STATUSES,
} from "@/modules/inquiry/domain/value-objects/InquiryCode";

export const submitSchoolInquirySchema = z
  .object({
    requestType: z.enum(INQUIRY_REQUEST_TYPES).optional(),
    schoolName: z
      .string()
      .trim()
      .min(3, "Nama sekolah / yayasan wajib diisi minimal 3 karakter.")
      .max(160, "Nama sekolah maksimal 160 karakter."),
    contactName: z
      .string()
      .trim()
      .min(3, "Nama narahubung wajib diisi minimal 3 karakter.")
      .max(120, "Nama narahubung maksimal 120 karakter."),
    email: z.string().trim().email("Alamat email sekolah tidak valid.").max(120),
    phone: z
      .string()
      .trim()
      .min(8, "Nomor WhatsApp / telepon minimal 8 digit.")
      .max(20, "Nomor telepon maksimal 20 karakter.")
      .regex(/^[0-9+\-\s()]+$/, "Nomor telepon hanya boleh berisi angka dan simbol +, -, ()."),
    studentCount: z.string().trim().min(1, "Perkiraan jumlah siswa wajib dipilih.").max(60),
    topic: z
      .string()
      .trim()
      .min(3, "Topik kebutuhan wajib diisi minimal 3 karakter.")
      .max(160, "Topik kebutuhan maksimal 160 karakter."),
    selectedPlanOrService: z
      .string()
      .trim()
      .max(160, "Pilihan paket atau layanan maksimal 160 karakter.")
      .optional(),
    preferredSchedule: z
      .string()
      .trim()
      .max(120, "Preferensi jadwal maksimal 120 karakter.")
      .optional(),
    notes: z.string().trim().max(600, "Catatan maksimal 600 karakter.").optional(),
  })
  .strict();

export const submitCustomerPortalInquirySchema = z
  .object({
    requestType: z.enum(INQUIRY_REQUEST_TYPES, {
      error: "Pilih jenis pengajuan Demo atau Kerja Sama.",
    }),
    schoolName: z
      .string()
      .trim()
      .min(3, "Nama sekolah / yayasan wajib diisi minimal 3 karakter.")
      .max(160, "Nama sekolah maksimal 160 karakter."),
    contactName: z
      .string()
      .trim()
      .min(3, "Nama narahubung wajib diisi minimal 3 karakter.")
      .max(120, "Nama narahubung maksimal 120 karakter."),
    phone: z
      .string()
      .trim()
      .min(8, "Nomor WhatsApp / telepon minimal 8 digit.")
      .max(20, "Nomor telepon maksimal 20 karakter.")
      .regex(/^[0-9+\-\s()]+$/, "Nomor telepon hanya boleh berisi angka dan simbol +, -, ()."),
    studentCount: z.string().trim().min(1, "Perkiraan jumlah siswa wajib dipilih.").max(60),
    topic: z
      .string()
      .trim()
      .min(3, "Judul atau topik kebutuhan wajib diisi minimal 3 karakter.")
      .max(160, "Topik kebutuhan maksimal 160 karakter."),
    selectedPlanOrService: z
      .string()
      .trim()
      .min(2, "Pilih paket atau layanan yang diminati.")
      .max(160, "Pilihan paket atau layanan maksimal 160 karakter."),
    preferredSchedule: z
      .string()
      .trim()
      .min(3, "Tentukan target jadwal pelaksanaan.")
      .max(120, "Preferensi jadwal maksimal 120 karakter."),
    notes: z.string().trim().max(600, "Catatan maksimal 600 karakter.").optional(),
  })
  .strict();

export const updateInquiryStatusSchema = z
  .object({
    id: z
      .string()
      .trim()
      .min(4, "ID inquiry tidak valid.")
      .max(64)
      .regex(/^[a-zA-Z0-9_-]+$/, "Format ID inquiry tidak valid."),
    status: z.enum(INQUIRY_STATUSES, {
      error: "Status tindak lanjut inquiry tidak valid.",
    }),
  })
  .strict();

export type SubmitSchoolInquiryInput = z.infer<typeof submitSchoolInquirySchema>;
export type SubmitCustomerPortalInquiryInput = z.infer<typeof submitCustomerPortalInquirySchema>;
export type UpdateInquiryStatusInput = z.infer<typeof updateInquiryStatusSchema>;
