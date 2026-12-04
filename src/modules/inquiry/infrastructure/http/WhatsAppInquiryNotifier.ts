import { getAppConfig } from "@/core/config/app-config";
import { normalizeWhatsAppNumber, type WhatsAppNotificationConfig } from "@/core/env";
import { getAppLoggerService } from "@/core/services/app-logger-service";
import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type {
  InquiryNotificationChannelStatus,
  InquiryNotificationRecipientResult,
  InquiryNotificationReport,
  InquiryNotifierPort,
} from "@/modules/inquiry/domain/interfaces/InquiryInterfaces";
import { INQUIRY_REQUEST_TYPE_LABELS } from "@/modules/inquiry/domain/value-objects/InquiryCode";

export type WhatsAppFetchLike = (
  input: string,
  init?: RequestInit,
) => Promise<{
  readonly ok: boolean;
  readonly status: number;
}>;

const WHATSAPP_CLOUD_API_BASE = "https://graph.facebook.com/v22.0";
const PHONE_NUMBER_ID_PATTERN = /^\d{5,32}$/;
const TEMPLATE_NAME_PATTERN = /^[a-z0-9_]{1,128}$/;
const REQUEST_TIMEOUT_MS = 5000;
const OFFICIAL_PROVIDER_ID = "whatsapp-business-cloud";

export function maskWhatsAppNumber(normalizedNumber: string): string {
  if (normalizedNumber.length <= 7) {
    return "****";
  }
  return `${normalizedNumber.slice(0, 5)}****${normalizedNumber.slice(-4)}`;
}

export function buildInquiryWhatsAppMessage(inquiry: SchoolInquiry): string {
  const typeLabel = INQUIRY_REQUEST_TYPE_LABELS[inquiry.requestType];
  const schoolWa = normalizeWhatsAppNumber(inquiry.phone);
  const lines = [
    `*[AKSAVENTRA] ${typeLabel} Baru*`,
    `Referensi: ${inquiry.id}`,
    `Sekolah: ${inquiry.schoolName}`,
    `Narahubung: ${inquiry.contactName}`,
    `No. WhatsApp: ${inquiry.phone}`,
    `Email: ${inquiry.email}`,
    `Skala Siswa: ${inquiry.studentCount}`,
    `Topik: ${inquiry.topic}`,
  ];

  if (inquiry.selectedPlanOrService) {
    lines.push(`Paket/Layanan: ${inquiry.selectedPlanOrService}`);
  }
  if (inquiry.preferredSchedule) {
    lines.push(`Jadwal Pilihan: ${inquiry.preferredSchedule}`);
  }
  if (inquiry.notes) {
    lines.push(`Catatan: ${inquiry.notes}`);
  }
  if (schoolWa) {
    lines.push(`Follow Up Langsung: https://wa.me/${schoolWa}`);
  }
  lines.push("Status tercatat di Admin Inbox (/admin) sebagai NEW.");

  return lines.join("\n");
}

function resolveOfficialEndpointUrl(phoneNumberId: string | null): string | null {
  if (!phoneNumberId || !PHONE_NUMBER_ID_PATTERN.test(phoneNumberId)) {
    return null;
  }
  return `${WHATSAPP_CLOUD_API_BASE}/${phoneNumberId}/messages`;
}

function buildOfficialMetaPayload(
  config: WhatsAppNotificationConfig,
  targetNumber: string,
  inquiry: SchoolInquiry,
): Record<string, unknown> {
  if (config.templateName && TEMPLATE_NAME_PATTERN.test(config.templateName)) {
    return {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: targetNumber,
      type: "template",
      template: {
        name: config.templateName,
        language: {
          code: config.templateLanguage || "id",
        },
        components: [
          {
            type: "body",
            parameters: [
              { type: "text", text: inquiry.id },
              { type: "text", text: inquiry.schoolName },
              { type: "text", text: `${inquiry.contactName} (${inquiry.phone})` },
              { type: "text", text: inquiry.topic },
            ],
          },
        ],
      },
    };
  }

  return {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: targetNumber,
    type: "text",
    text: {
      preview_url: false,
      body: buildInquiryWhatsAppMessage(inquiry),
    },
  };
}

/**
 * Direct adapter for the official WhatsApp Business Platform (Meta Cloud API) without
 * any third-party gateway brokers. Dispatches notifications to up to 2 configured
 * administrator WhatsApp numbers whenever a school submits a demo or consultation request.
 */
export class WhatsAppInquiryNotifier implements InquiryNotifierPort {
  private readonly config: WhatsAppNotificationConfig;
  private readonly fetchImpl: WhatsAppFetchLike;

  constructor(
    config: WhatsAppNotificationConfig = getAppConfig().getWhatsAppNotificationConfig(),
    options?: {
      readonly fetchImpl?: WhatsAppFetchLike;
    },
  ) {
    this.config = config;
    this.fetchImpl = options?.fetchImpl ?? ((url, init) => fetch(url, init));
  }

  public getChannelStatus(): InquiryNotificationChannelStatus {
    const endpoint = resolveOfficialEndpointUrl(this.config.phoneNumberId);
    const configured = Boolean(
      endpoint && this.config.accessToken && this.config.recipients.length > 0,
    );

    return {
      configured,
      provider: OFFICIAL_PROVIDER_ID,
      recipientCount: this.config.recipients.length,
      maskedRecipients: this.config.recipients.map(maskWhatsAppNumber),
    };
  }

  public async notifyNewInquiry(inquiry: SchoolInquiry): Promise<InquiryNotificationReport> {
    const status = this.getChannelStatus();
    const endpoint = resolveOfficialEndpointUrl(this.config.phoneNumberId);

    if (!status.configured || !endpoint || !this.config.accessToken) {
      getAppLoggerService().info({
        type: "WHATSAPP_BUSINESS_NOTIFICATION_SKIPPED",
        inquiryId: inquiry.id,
        provider: OFFICIAL_PROVIDER_ID,
        recipientCount: this.config.recipients.length,
        reason: "WhatsApp Business Phone Number ID, Access Token, or recipient numbers missing.",
      });

      return {
        configured: false,
        provider: OFFICIAL_PROVIDER_ID,
        totalTargets: this.config.recipients.length,
        sentCount: 0,
        failedCount: 0,
        recipients: this.config.recipients.map((num) => ({
          maskedNumber: maskWhatsAppNumber(num),
          status: "SKIPPED",
          reason: "WhatsApp Business Cloud API belum dikonfigurasi.",
        })),
      };
    }

    const accessToken = this.config.accessToken;

    const settled = await Promise.allSettled(
      this.config.recipients.map(
        async (targetNumber): Promise<InquiryNotificationRecipientResult> => {
          const maskedNumber = maskWhatsAppNumber(targetNumber);
          const body = JSON.stringify(buildOfficialMetaPayload(this.config, targetNumber, inquiry));

          try {
            const response = await this.fetchImpl(endpoint, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
              },
              body,
              signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
            });

            if (!response.ok) {
              return {
                maskedNumber,
                status: "FAILED",
                reason: `HTTP ${response.status}`,
              };
            }

            return {
              maskedNumber,
              status: "SENT",
            };
          } catch {
            return {
              maskedNumber,
              status: "FAILED",
              reason: "Network or timeout error",
            };
          }
        },
      ),
    );

    const recipients: InquiryNotificationRecipientResult[] = settled.map((entry, idx) => {
      if (entry.status === "fulfilled") {
        return entry.value;
      }
      const fallbackNum = this.config.recipients[idx] ?? "";
      return {
        maskedNumber: maskWhatsAppNumber(fallbackNum),
        status: "FAILED",
        reason: "Unexpected dispatch failure",
      };
    });

    const sentCount = recipients.filter((item) => item.status === "SENT").length;
    const failedCount = recipients.filter((item) => item.status === "FAILED").length;

    getAppLoggerService().info({
      type: "WHATSAPP_BUSINESS_NOTIFICATION_DISPATCHED",
      inquiryId: inquiry.id,
      provider: OFFICIAL_PROVIDER_ID,
      totalTargets: recipients.length,
      sentCount,
      failedCount,
    });

    return {
      configured: true,
      provider: OFFICIAL_PROVIDER_ID,
      totalTargets: recipients.length,
      sentCount,
      failedCount,
      recipients,
    };
  }
}

export function resolveInquiryNotifier(): InquiryNotifierPort {
  return new WhatsAppInquiryNotifier();
}
