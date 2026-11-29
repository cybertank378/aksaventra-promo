import type { InquiryRepositoryPort } from "@/modules/inquiry/application/ports/inquiry-repository-port";
import type { InquiryStatus } from "@/modules/inquiry/domain/inquiry-status";
import { createSchoolInquiry, type SchoolInquiry } from "@/modules/inquiry/domain/school-inquiry";

export interface PrismaInquiryRow {
  readonly id: string;
  readonly schoolName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly studentCount: string;
  readonly topic: string;
  readonly notes: string | null;
  readonly status: InquiryStatus;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface InquiryPrismaClient {
  schoolInquiryRecord: {
    findMany(args: { orderBy: { createdAt: "desc" } }): Promise<PrismaInquiryRow[]>;
    findUnique(args: { where: { id: string } }): Promise<PrismaInquiryRow | null>;
    upsert(args: {
      where: { id: string };
      create: {
        id: string;
        schoolName: string;
        contactName: string;
        email: string;
        phone: string;
        studentCount: string;
        topic: string;
        notes: string | null;
        status: InquiryStatus;
      };
      update: {
        status: InquiryStatus;
        notes: string | null;
      };
    }): Promise<PrismaInquiryRow>;
  };
}

function mapInquiryRow(row: PrismaInquiryRow): SchoolInquiry {
  return createSchoolInquiry({
    id: row.id,
    schoolName: row.schoolName,
    contactName: row.contactName,
    email: row.email,
    phone: row.phone,
    studentCount: row.studentCount,
    topic: row.topic,
    notes: row.notes,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export class PrismaInquiryAdapter implements InquiryRepositoryPort {
  constructor(private readonly prisma: InquiryPrismaClient) {}

  public async findAll(): Promise<readonly SchoolInquiry[]> {
    const rows = await this.prisma.schoolInquiryRecord.findMany({
      orderBy: { createdAt: "desc" },
    });
    return Object.freeze(rows.map(mapInquiryRow));
  }

  public async findById(id: string): Promise<SchoolInquiry | null> {
    const row = await this.prisma.schoolInquiryRecord.findUnique({
      where: { id },
    });
    return row ? mapInquiryRow(row) : null;
  }

  public async save(inquiry: SchoolInquiry): Promise<SchoolInquiry> {
    const row = await this.prisma.schoolInquiryRecord.upsert({
      where: { id: inquiry.id },
      create: {
        id: inquiry.id,
        schoolName: inquiry.schoolName,
        contactName: inquiry.contactName,
        email: inquiry.email,
        phone: inquiry.phone,
        studentCount: inquiry.studentCount,
        topic: inquiry.topic,
        notes: inquiry.notes,
        status: inquiry.status,
      },
      update: {
        status: inquiry.status,
        notes: inquiry.notes,
      },
    });
    return mapInquiryRow(row);
  }
}
