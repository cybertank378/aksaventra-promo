import { z } from "zod";
import { INQUIRY_STATUSES } from "@/modules/inquiry/domain/inquiry-status";

export const submitSchoolInquirySchema = z
  .object({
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
export type UpdateInquiryStatusInput = z.infer<typeof updateInquiryStatusSchema>;
