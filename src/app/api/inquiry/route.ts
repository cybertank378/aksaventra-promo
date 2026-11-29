import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { getCsrfGuard } from "@/app/core/auth/csrf-guard";
import { ApiError } from "@/app/core/errors/ApiError";
import { DomainError } from "@/app/core/errors/DomainError";
import { getPrismaService } from "@/app/core/services/prisma-service";
import { HttpResultHandler } from "@/app/core/utils/HttpResultHandler";
import { schoolInquiryInputSchema } from "@/modules/catalog/application/schemas/catalog-input-schema";
import { sanitizePlainText } from "@/modules/catalog/domain/text-sanitizer";

export async function POST(request: NextRequest) {
  if (!getCsrfGuard().verifySameOrigin(request)) {
    return HttpResultHandler.handleError(
      DomainError.forbidden("Origin permintaan tidak diizinkan."),
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return HttpResultHandler.handleError(
      DomainError.badRequest("Format JSON permintaan konsultasi tidak valid."),
    );
  }

  const parsed = schoolInquiryInputSchema.safeParse(body);
  if (!parsed.success) {
    return HttpResultHandler.handleError(
      DomainError.badRequest(
        parsed.error.issues[0]?.message ?? "Data formulir konsultasi tidak valid.",
      ),
    );
  }

  const referenceId = `INQ-${randomUUID().slice(0, 8).toUpperCase()}`;
  const sanitizedSchoolName = sanitizePlainText(parsed.data.schoolName);
  const sanitizedContactName = sanitizePlainText(parsed.data.contactName);
  const sanitizedTopic = sanitizePlainText(parsed.data.topic);
  const sanitizedNotes = parsed.data.notes ? sanitizePlainText(parsed.data.notes) : null;

  const prisma = getPrismaService().getClient();
  if (prisma) {
    try {
      await prisma.schoolInquiryRecord.create({
        data: {
          id: referenceId,
          schoolName: sanitizedSchoolName,
          contactName: sanitizedContactName,
          email: parsed.data.email.trim().toLowerCase(),
          phone: parsed.data.phone.trim(),
          studentCount: sanitizePlainText(parsed.data.studentCount),
          topic: sanitizedTopic,
          notes: sanitizedNotes,
          status: "NEW",
        },
      });
    } catch {
      return HttpResultHandler.handleError(
        new ApiError("Gagal menyimpan permintaan konsultasi sekolah.", 500, "REPOSITORY_ERROR"),
      );
    }
  }

  return HttpResultHandler.jsonNoStore(
    {
      referenceId,
      topic: sanitizedTopic,
      status: "NEW",
      receivedAt: new Date().toISOString(),
    },
    201,
  );
}
