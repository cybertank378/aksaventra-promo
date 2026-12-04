import type { SchoolInquiryDTO } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";

export function toSchoolInquiryDTO(entity: SchoolInquiry): SchoolInquiryDTO {
  return {
    id: entity.id,
    requestType: entity.requestType,
    schoolName: entity.schoolName,
    contactName: entity.contactName,
    email: entity.email,
    phone: entity.phone,
    studentCount: entity.studentCount,
    topic: entity.topic,
    selectedPlanOrService: entity.selectedPlanOrService,
    preferredSchedule: entity.preferredSchedule,
    notes: entity.notes,
    status: entity.status,
    customerId: entity.customerId,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}
