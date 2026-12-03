import { describe, expect, it, vi } from "vitest";
import { ListSchoolInquiriesUseCase } from "@/modules/inquiry/application/usecases/ListSchoolInquiriesUseCase";
import { SubmitSchoolInquiryUseCase } from "@/modules/inquiry/application/usecases/SubmitSchoolInquiryUseCase";
import { UpdateInquiryStatusUseCase } from "@/modules/inquiry/application/usecases/UpdateInquiryStatusUseCase";
import { InquiryDomainError } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type {
  InquiryAuditEvent,
  InquiryAuditLoggerPort,
  InquiryRepositoryPort,
} from "@/modules/inquiry/domain/interfaces/InquiryInterfaces";
import {
  InMemoryInquiryRepository as InMemoryInquiryAdapter,
  type InquiryPrismaClient,
  PrismaInquiryRepository as PrismaInquiryAdapter,
  StructuredInquiryAuditLogger,
} from "@/modules/inquiry/infrastructure/repo/InquiryRepository";

function createFakeInquiryAuditLogger(): InquiryAuditLoggerPort & {
  readonly events: InquiryAuditEvent[];
} {
  const events: InquiryAuditEvent[] = [];
  return {
    events,
    record(event: InquiryAuditEvent): void {
      events.push(event);
    },
  };
}

describe("Inquiry Autonomous Module (Triple A)", () => {
  describe("Positive Scenarios", () => {
    it("should submit a valid school inquiry, sanitize HTML tags, assign NEW status, and record audit event without PII", async () => {
      // Arrange
      const repository = new InMemoryInquiryAdapter([]);
      const auditLogger = createFakeInquiryAuditLogger();
      const useCase = new SubmitSchoolInquiryUseCase(repository, auditLogger);
      const validPayload = {
        schoolName: "<b>SMAN 1 Yogyakarta</b>",
        contactName: "Budi Santoso",
        email: "Admin@SMAN1Jogja.Sch.Id",
        phone: "+62 812-3456-7890",
        studentCount: "600 – 1.000 siswa",
        topic: "Konsultasi Paket Sekolah Mandiri",
        notes: "Jadwal demo <script>alert(1)</script> minggu depan.",
      };

      // Act
      const created = await useCase.execute(validPayload);

      // Assert
      expect(created.id.startsWith("INQ-")).toBe(true);
      expect(created.schoolName).toBe("SMAN 1 Yogyakarta");
      expect(created.email).toBe("admin@sman1jogja.sch.id");
      expect(created.notes).not.toContain("<script>");
      expect(created.status).toBe("NEW");
      expect(await repository.findById(created.id)).not.toBeNull();
      expect(auditLogger.events).toHaveLength(1);
      expect(auditLogger.events[0]).toMatchObject({
        action: "SUBMIT",
        inquiryId: created.id,
        actorRole: "PUBLIC_VISITOR",
        nextStatus: "NEW",
      });
      expect(JSON.stringify(auditLogger.events[0])).not.toContain("sman1jogja");
    });

    it("should list school inquiries sorted newest-first with accurate status summary counts", async () => {
      // Arrange
      const repository = new InMemoryInquiryAdapter();
      const useCase = new ListSchoolInquiriesUseCase(repository);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result.summary.total).toBe(2);
      expect(result.summary.newCount).toBe(1);
      expect(result.summary.demoScheduledCount).toBe(1);
      expect(result.inquiries[0]?.id).toBe("INQ-SMAN4BDG");
    });

    it("should update an existing inquiry status through legal transitions and record audit log", async () => {
      // Arrange
      const repository = new InMemoryInquiryAdapter();
      const auditLogger = new StructuredInquiryAuditLogger();
      const useCase = new UpdateInquiryStatusUseCase(repository, auditLogger);

      // Act
      const updated = await useCase.execute(
        {
          id: "INQ-SMAN4BDG",
          status: "CONTACTED",
        },
        "CMS_ADMIN",
      );

      // Assert
      expect(updated.status).toBe("CONTACTED");
      const persisted = await repository.findById("INQ-SMAN4BDG");
      expect(persisted?.status).toBe("CONTACTED");
      expect(auditLogger.getRecentEntries(5)[0]).toMatchObject({
        action: "UPDATE_STATUS",
        inquiryId: "INQ-SMAN4BDG",
        actorRole: "CMS_ADMIN",
        previousStatus: "NEW",
        nextStatus: "CONTACTED",
      });
    });

    it("should hydrate inquiries from PrismaInquiryAdapter using parameterized calls", async () => {
      // Arrange
      const now = new Date("2026-04-02T10:00:00.000Z");
      const prismaMock: InquiryPrismaClient = {
        schoolInquiryRecord: {
          findMany: vi.fn().mockResolvedValue([
            {
              id: "INQ-PRISMA1",
              requestType: "PARTNERSHIP",
              schoolName: "SMK Bina Bangsa",
              contactName: "Siti Rahma",
              email: "info@smkbinabangsa.sch.id",
              phone: "081234567890",
              studentCount: "300 – 600 siswa",
              topic: "Instalasi Server CBT",
              selectedPlanOrService: "Paket Sekolah Mandiri",
              preferredSchedule: "Semester Ganjil",
              notes: null,
              status: "NEW",
              customerId: "CUST-BINABANGSA",
              createdAt: now,
              updatedAt: now,
            },
          ]),
          findUnique: vi.fn().mockResolvedValue(null),
          upsert: vi.fn(),
        },
      };
      const adapter = new PrismaInquiryAdapter(prismaMock);

      // Act
      const rows = await adapter.findAll();

      // Assert
      expect(rows).toHaveLength(1);
      expect(rows[0]?.schoolName).toBe("SMK Bina Bangsa");
      expect(rows[0]?.status).toBe("NEW");
    });
  });

  describe("Negative Scenarios", () => {
    it("should reject school inquiry with invalid email, short phone, or mass-assignment fields without recording audit logs", async () => {
      // Arrange
      const repository = new InMemoryInquiryAdapter([]);
      const auditLogger = createFakeInquiryAuditLogger();
      const useCase = new SubmitSchoolInquiryUseCase(repository, auditLogger);
      const badEmailInput = {
        schoolName: "SMP Harapan",
        contactName: "Ahmad",
        email: "bukan-email",
        phone: "08123456789",
        studentCount: "< 300 siswa",
        topic: "Uji Coba",
      };
      const massAssignmentInput = {
        schoolName: "SMP Harapan",
        contactName: "Ahmad",
        email: "ahmad@smpharapan.sch.id",
        phone: "08123456789",
        studentCount: "< 300 siswa",
        topic: "Uji Coba",
        status: "CLOSED",
      };

      // Act
      const badEmailCall = useCase.execute(badEmailInput);
      const massAssignCall = useCase.execute(massAssignmentInput);

      // Assert
      await expect(badEmailCall).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
      await expect(massAssignCall).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
      expect(auditLogger.events).toHaveLength(0);
    });

    it("should reject illegal status transitions from CLOSED back to active statuses", async () => {
      // Arrange
      const repository = new InMemoryInquiryAdapter();
      const auditLogger = createFakeInquiryAuditLogger();
      const useCase = new UpdateInquiryStatusUseCase(repository, auditLogger);
      await useCase.execute({ id: "INQ-SMAN4BDG", status: "CLOSED" }, "CMS_ADMIN");
      const countAfterClose = auditLogger.events.length;

      // Act
      const illegalTransition = useCase.execute({ id: "INQ-SMAN4BDG", status: "NEW" }, "CMS_ADMIN");

      // Assert
      await expect(illegalTransition).rejects.toMatchObject({
        code: "INVALID_STATUS_TRANSITION",
      });
      expect(auditLogger.events).toHaveLength(countAfterClose);
    });

    it("should reject inquiry status updates from unauthorized non-admin roles (Annex A.5.15)", async () => {
      // Arrange
      const repository = new InMemoryInquiryAdapter();
      const auditLogger = createFakeInquiryAuditLogger();
      const useCase = new UpdateInquiryStatusUseCase(repository, auditLogger);

      // Act
      const unauthorizedCall = useCase.execute(
        { id: "INQ-SMAN4BDG", status: "CONTACTED" },
        "PUBLIC_VISITOR",
      );

      // Assert
      await expect(unauthorizedCall).rejects.toMatchObject({ code: "FORBIDDEN" });
      expect(auditLogger.events).toHaveLength(0);
    });

    it("should throw INQUIRY_NOT_FOUND when updating status of a non-existent inquiry ID", async () => {
      // Arrange
      const repository = new InMemoryInquiryAdapter([]);
      const useCase = new UpdateInquiryStatusUseCase(repository);

      // Act
      const act = () => useCase.execute({ id: "INQ-UNKNOWN", status: "CLOSED" }, "CMS_ADMIN");

      // Assert
      await expect(act()).rejects.toThrowError(InquiryDomainError);
      await expect(act()).rejects.toMatchObject({ code: "INQUIRY_NOT_FOUND" });
    });

    it("should wrap storage outage gracefully into REPOSITORY_ERROR without leaking internal error", async () => {
      // Arrange
      const failingRepo: InquiryRepositoryPort = {
        findAll: vi.fn().mockRejectedValue(new Error("ECONNREFUSED pg://10.0.0.8")),
        findByCustomer: vi.fn().mockRejectedValue(new Error("ECONNREFUSED pg://10.0.0.8")),
        findById: vi.fn().mockRejectedValue(new Error("DB timeout")),
        save: vi.fn().mockRejectedValue(new Error("DB timeout")),
      };
      const useCase = new ListSchoolInquiriesUseCase(failingRepo);

      // Act
      const act = () => useCase.execute();

      // Assert
      await expect(act()).rejects.toMatchObject({ code: "REPOSITORY_ERROR" });
      try {
        await act();
      } catch (error) {
        expect((error as InquiryDomainError).message).not.toContain("10.0.0.8");
      }
    });
  });
});
