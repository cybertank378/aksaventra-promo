import type { SchoolInquiry } from "@/modules/inquiry/domain/school-inquiry";

export interface InquiryRepositoryPort {
  findAll(): Promise<readonly SchoolInquiry[]>;
  findById(id: string): Promise<SchoolInquiry | null>;
  save(inquiry: SchoolInquiry): Promise<SchoolInquiry>;
}
