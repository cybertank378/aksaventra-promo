import type { NextRequest } from "next/server";
import { z } from "zod";
import { getCmsSessionManager } from "@/app/core/auth/cms-session-manager";
import { getCsrfGuard } from "@/app/core/auth/csrf-guard";
import { getAppConfig } from "@/app/core/config/app-config";
import { ApiError } from "@/app/core/errors/ApiError";
import { DomainError } from "@/app/core/errors/DomainError";
import { HttpResultHandler } from "@/app/core/utils/HttpResultHandler";

const loginSchema = z
  .object({
    email: z.string().trim().email("Format email admin tidak valid.").max(120),
    password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(128),
  })
  .strict();

export async function GET(request: NextRequest) {
  const session = getCmsSessionManager().verifySessionFromRequest(request);

  if (!session) {
    return HttpResultHandler.jsonNoStore({ authenticated: false }, 200);
  }

  const csrfToken = request.cookies.get(getAppConfig().cookies.csrfToken)?.value;
  return HttpResultHandler.jsonNoStore(
    {
      authenticated: true,
      role: session.role,
      csrfConfigured: Boolean(csrfToken),
    },
    200,
  );
}

export async function POST(request: NextRequest) {
  const csrfGuard = getCsrfGuard();
  const sessionManager = getCmsSessionManager();

  if (!csrfGuard.verifySameOrigin(request)) {
    return HttpResultHandler.handleError(
      DomainError.forbidden("Origin permintaan tidak diizinkan."),
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return HttpResultHandler.handleError(DomainError.badRequest("Format JSON login tidak valid."));
  }

  const parsed = loginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return HttpResultHandler.handleError(
      DomainError.badRequest(parsed.error.issues[0]?.message ?? "Kredensial login tidak valid."),
    );
  }

  const isValid = await sessionManager.verifyAdminCredentials(
    parsed.data.email,
    parsed.data.password,
  );
  if (!isValid) {
    return HttpResultHandler.handleError(
      DomainError.unauthorized("Email atau kata sandi admin tidak valid."),
    );
  }

  const sessionToken = sessionManager.createSignedToken("cms-admin");
  if (!sessionToken) {
    return HttpResultHandler.handleError(
      new ApiError(
        "Konfigurasi keamanan sesi CMS belum tersedia di server.",
        503,
        "SERVICE_UNAVAILABLE",
      ),
    );
  }

  const csrfToken = sessionManager.generateCsrfToken();
  const response = HttpResultHandler.jsonNoStore(
    { authenticated: true, role: "CMS_ADMIN" as const },
    200,
  );
  sessionManager.attachSessionCookies(response, sessionToken, csrfToken);
  return response;
}

export async function DELETE(request: NextRequest) {
  const csrfGuard = getCsrfGuard();
  const sessionManager = getCmsSessionManager();

  if (!csrfGuard.verifySameOrigin(request)) {
    return HttpResultHandler.handleError(
      DomainError.forbidden("Origin permintaan tidak diizinkan."),
    );
  }

  const session = sessionManager.verifySessionFromRequest(request);
  if (session && !csrfGuard.verifyDoubleSubmitToken(request)) {
    return HttpResultHandler.handleError(DomainError.forbidden("Token CSRF tidak valid."));
  }

  const response = HttpResultHandler.jsonNoStore({ authenticated: false }, 200);
  sessionManager.clearSessionCookies(response);
  return response;
}
