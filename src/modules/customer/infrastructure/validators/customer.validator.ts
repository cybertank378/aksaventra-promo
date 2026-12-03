import { z } from "zod";

export const registerCustomerSchema = z
  .object({
    schoolName: z
      .string()
      .trim()
      .min(3, "Nama sekolah / yayasan wajib diisi minimal 3 karakter.")
      .max(160, "Nama sekolah maksimal 160 karakter."),
    contactName: z
      .string()
      .trim()
      .min(3, "Nama penanggung jawab wajib diisi minimal 3 karakter.")
      .max(120, "Nama penanggung jawab maksimal 120 karakter."),
    email: z.string().trim().email("Alamat email sekolah tidak valid.").max(120),
    phone: z
      .string()
      .trim()
      .min(8, "Nomor WhatsApp / telepon minimal 8 digit.")
      .max(20, "Nomor telepon maksimal 20 karakter.")
      .regex(/^[0-9+\-\s()]+$/, "Nomor telepon hanya boleh berisi angka dan simbol +, -, ()."),
    studentCount: z.string().trim().min(1, "Perkiraan jumlah siswa wajib dipilih.").max(60),
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .max(128, "Kata sandi maksimal 128 karakter."),
  })
  .strict();

export const loginCustomerSchema = z
  .object({
    email: z.string().trim().email("Format email sekolah tidak valid.").max(120),
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .max(128, "Kata sandi maksimal 128 karakter."),
  })
  .strict();

export const customerAuthRequestSchema = z.discriminatedUnion("action", [
  registerCustomerSchema.extend({ action: z.literal("register") }).strict(),
  loginCustomerSchema.extend({ action: z.literal("login") }).strict(),
]);

export type RegisterCustomerInput = z.infer<typeof registerCustomerSchema>;
export type LoginCustomerInput = z.infer<typeof loginCustomerSchema>;
export type CustomerAuthRequestInput = z.infer<typeof customerAuthRequestSchema>;
