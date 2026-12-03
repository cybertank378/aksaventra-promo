import { describe, expect, it, vi } from "vitest";
import { normalizeWhatsAppNumber } from "@/core/env";
import { SubmitSchoolInquiryUseCase } from "@/modules/inquiry/application/usecases/SubmitSchoolInquiryUseCase";
import { createSchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type { InquiryNotifierPort } from "@/modules/inquiry/domain/interfaces/InquiryInterfaces";
import {
  buildInquiryWhatsAppMessage,
  maskWhatsAppNumber,
  WhatsAppInquiryNotifier,
} from "@/modules/inquiry/infrastructure/http/WhatsAppInquiryNotifier";
import { InMemoryInquiryRepository } from "@/modules/inquiry/infrastructure/repo/InquiryRepository";

function createSampleInquiry() {
  return createSchoolInquiry({
    id: "INQ-WA2026",
    requestType: "DEMO",
    schoolName: "SMAN 1 Nusantara",
    contactName: "Ibu Rina (Wakasek)",
    email: "rina@sman1nusantara.sch.id",
    phone: "0812-3456-7890",
    studentCount: "600 – 1.000 siswa",
    topic: "Permintaan Demo Live CBT",
    selectedPlanOrService: "Paket Sekolah Mandiri",
    preferredSchedule: "Kamis, 10.00 WIB",
    notes: "Siap simulasi 3 ruang lab.",
    status: "NEW",
  });
}

describe("Official WhatsApp Business Direct Notifier (2 Numbers, No Third-Party) (Triple A)", () => {
  describe("Positive Scenarios", () => {
    it("should normalize Indonesian WhatsApp numbers and mask recipient digits cleanly", () => {
      // Arrange & Act
      const n1 = normalizeWhatsAppNumber("0812-3456-7890");
      const n2 = normalizeWhatsAppNumber("+62 813 9876 5432");

      // Assert
      expect(n1).toBe("6281234567890");
      expect(n2).toBe("6281398765432");
      expect(maskWhatsAppNumber(n1 ?? "")).toBe("62812****7890");
      expect(maskWhatsAppNumber(n2 ?? "")).toBe("62813****5432");
    });

    it("should dispatch notifications directly via official Meta WhatsApp Business Cloud API to both numbers", async () => {
      // Arrange
      const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
      const notifier = new WhatsAppInquiryNotifier(
        {
          phoneNumberId: "123456789012345",
          accessToken: "meta-business-system-token",
          templateName: null,
          templateLanguage: "id",
          recipients: ["6281200000001", "6281200000002"],
        },
        { fetchImpl: fetchMock },
      );
      const inquiry = createSampleInquiry();

      // Act
      const status = notifier.getChannelStatus();
      const report = await notifier.notifyNewInquiry(inquiry);

      // Assert
      expect(status).toMatchObject({
        configured: true,
        provider: "whatsapp-business-cloud",
        recipientCount: 2,
        maskedRecipients: ["62812****0001", "62812****0002"],
      });
      expect(report.configured).toBe(true);
      expect(report.totalTargets).toBe(2);
      expect(report.sentCount).toBe(2);
      expect(report.failedCount).toBe(0);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(fetchMock.mock.calls[0]?.[0]).toBe(
        "https://graph.facebook.com/v22.0/123456789012345/messages",
      );

      const firstHeaders = (fetchMock.mock.calls[0]?.[1]?.headers ?? {}) as Record<string, string>;
      expect(firstHeaders.Authorization).toBe("Bearer meta-business-system-token");

      const firstBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)) as {
        messaging_product: string;
        to: string;
        type: string;
        text: { body: string };
      };
      const secondBody = JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body)) as {
        to: string;
      };
      expect(firstBody.messaging_product).toBe("whatsapp");
      expect(firstBody.type).toBe("text");
      expect(firstBody.to).toBe("6281200000001");
      expect(secondBody.to).toBe("6281200000002");
      expect(firstBody.text.body).toContain("INQ-WA2026");
      expect(firstBody.text.body).toContain("https://wa.me/6281234567890");
    });

    it("should send official approved WhatsApp Business template payloads when templateName is configured", async () => {
      // Arrange
      const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
      const notifier = new WhatsAppInquiryNotifier(
        {
          phoneNumberId: "987654321098765",
          accessToken: "meta-business-system-token",
          templateName: "notifikasi_demo_aksaventra",
          templateLanguage: "id",
          recipients: ["6281111111111", "6282222222222"],
        },
        { fetchImpl: fetchMock },
      );

      // Act
      const report = await notifier.notifyNewInquiry(createSampleInquiry());

      // Assert
      expect(report.sentCount).toBe(2);
      const firstBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)) as {
        type: string;
        template: {
          name: string;
          language: { code: string };
          components: Array<{ parameters: Array<{ text: string }> }>;
        };
      };
      expect(firstBody.type).toBe("template");
      expect(firstBody.template.name).toBe("notifikasi_demo_aksaventra");
      expect(firstBody.template.language.code).toBe("id");
      expect(firstBody.template.components[0]?.parameters[0]?.text).toBe("INQ-WA2026");
      expect(firstBody.template.components[0]?.parameters[1]?.text).toBe("SMAN 1 Nusantara");
    });

    it("should build structured Indonesian WhatsApp alert copy including direct follow-up link", () => {
      // Arrange & Act
      const message = buildInquiryWhatsAppMessage(createSampleInquiry());

      // Assert
      expect(message).toContain("*[AKSAVENTRA] Pengajuan Demo Baru*");
      expect(message).toContain("Referensi: INQ-WA2026");
      expect(message).toContain("Paket/Layanan: Paket Sekolah Mandiri");
      expect(message).toContain("Jadwal Pilihan: Kamis, 10.00 WIB");
      expect(message).toContain("Follow Up Langsung: https://wa.me/6281234567890");
    });
  });

  describe("Negative & Resilience Scenarios", () => {
    it("should skip dispatch gracefully without network calls when Phone Number ID or Access Token is missing", async () => {
      // Arrange
      const fetchMock = vi.fn();
      const notifier = new WhatsAppInquiryNotifier(
        {
          phoneNumberId: "123456789012345",
          accessToken: null,
          templateName: null,
          templateLanguage: "id",
          recipients: ["6281200000001", "6281200000002"],
        },
        { fetchImpl: fetchMock },
      );

      // Act
      const report = await notifier.notifyNewInquiry(createSampleInquiry());

      // Assert
      expect(report.configured).toBe(false);
      expect(report.sentCount).toBe(0);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("should reject non-numeric Phone Number IDs to prevent path traversal / SSRF against Meta Graph API", async () => {
      // Arrange
      const fetchMock = vi.fn();
      const notifier = new WhatsAppInquiryNotifier(
        {
          phoneNumberId: "../evil-endpoint/123",
          accessToken: "meta-token",
          templateName: null,
          templateLanguage: "id",
          recipients: ["6281200000001", "6281200000002"],
        },
        { fetchImpl: fetchMock },
      );

      // Act
      const status = notifier.getChannelStatus();
      const report = await notifier.notifyNewInquiry(createSampleInquiry());

      // Assert
      expect(status.configured).toBe(false);
      expect(report.configured).toBe(false);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("should isolate partial recipient failures and never fail SubmitSchoolInquiryUseCase when Meta API errors", async () => {
      // Arrange
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce({ ok: true, status: 200 })
        .mockResolvedValueOnce({ ok: false, status: 503 });
      const notifier = new WhatsAppInquiryNotifier(
        {
          phoneNumberId: "123456789012345",
          accessToken: "meta-token",
          templateName: null,
          templateLanguage: "id",
          recipients: ["6281200000001", "6281200000002"],
        },
        { fetchImpl: fetchMock },
      );
      const repo = new InMemoryInquiryRepository([]);
      const useCase = new SubmitSchoolInquiryUseCase(repo, undefined, notifier);

      // Act — Partial failure (1 sent, 1 failed)
      const outcome = await useCase.executeWithReport({
        schoolName: "SMK Merdeka",
        contactName: "Pak Andi",
        email: "andi@smkmerdeka.sch.id",
        phone: "0813-2222-3333",
        studentCount: "300 – 600 siswa",
        topic: "Demo CBT Sekolah",
      });

      // Act — Throwing notifier still persists inquiry
      const throwingNotifier: InquiryNotifierPort = {
        getChannelStatus: () => ({
          configured: true,
          provider: "whatsapp-business-cloud",
          recipientCount: 2,
          maskedRecipients: [],
        }),
        notifyNewInquiry: vi.fn().mockRejectedValue(new Error("Meta API timeout")),
      };
      const resilientUseCase = new SubmitSchoolInquiryUseCase(repo, undefined, throwingNotifier);
      const savedDespiteError = await resilientUseCase.execute({
        schoolName: "SMK Tangguh",
        contactName: "Ibu Dewi",
        email: "dewi@smktangguh.sch.id",
        phone: "0813-4444-5555",
        studentCount: "< 300 siswa",
        topic: "Konsultasi Mini PC",
      });

      // Assert
      expect(outcome.inquiry.id.startsWith("INQ-")).toBe(true);
      expect(outcome.notification?.sentCount).toBe(1);
      expect(outcome.notification?.failedCount).toBe(1);
      expect(await repo.findById(outcome.inquiry.id)).not.toBeNull();
      expect(await repo.findById(savedDespiteError.id)).not.toBeNull();
    });
  });
});
