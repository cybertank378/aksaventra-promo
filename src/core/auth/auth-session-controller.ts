import type { NextRequest } from "next/server";
import { z } from "zod";
import type { CmsSessionManager } from "@/core/auth/cms-session-manager";
import type { CsrfGuard } from "@/core/auth/csrf-guard";
import { BaseController } from "@/core/base/BaseController";
import type { AppConfigService } from "@/core/config/app-config";
import { ApiError } from "@/core/errors/ApiError";
import { DomainError } from "@/core/errors/DomainError";

const loginSchema = z
  .object({
    email: z.string().trim().email("Format email admin tidak valid.").max(120),
    password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(128),
  })
  .strict();

export interface AuthSessionControllerDeps {
  readonly sessionManager: CmsSessionManager;
  readonly csrfGuard: CsrfGuard;
  readonly appConfig: AppConfigService;
}

/**
 * HTTP Controller for /api/auth/session (ISO/IEC 27001 Annex A.5.15, A.8.5, A.8.28).
 * Handles session introspection, Argon2id login, HMAC-SHA256 cookie attachment, and CSRF-verified logout.
 */
export class AuthSessionController extends BaseController {
  private readonly sessionManager: CmsSessionManager;
  private readonly csrfGuard: CsrfGuard;
  private readonly appConfig: AppConfigService;

  public constructor(deps: AuthSessionControllerDeps) {
    super();
    this.sessionManager = deps.sessionManager;
    this.csrfGuard = deps.csrfGuard;
    this.appConfig = deps.appConfig;
  }

  public async handleGet(request: NextRequest) {
    const session = this.sessionManager.verifySessionFromRequest(request);

    if (!session) {
      return this.okNoStore({ authenticated: false }, 200);
    }

    const csrfToken = request.cookies.get(this.appConfig.cookies.csrfToken)?.value;
    return this.okNoStore(
      {
        authenticated: true,
        role: session.role,
        csrfConfigured: Boolean(csrfToken),
      },
      200,
    );
  }

  public async handlePost(request: NextRequest) {
    if (!this.csrfGuard.verifySameOrigin(request)) {
      return this.handleError(DomainError.forbidden("Origin permintaan tidak diizinkan."));
    }

    const bodyResult = await this.parseJsonBody(request, "Format JSON login tidak valid.");
    if (!bodyResult.ok) {
      return bodyResult.response;
    }

    const parsed = loginSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return this.handleError(
        DomainError.badRequest(parsed.error.issues[0]?.message ?? "Kredensial login tidak valid."),
      );
    }

    const isValid = await this.sessionManager.verifyAdminCredentials(
      parsed.data.email,
      parsed.data.password,
    );
    if (!isValid) {
      return this.handleError(DomainError.unauthorized("Email atau kata sandi admin tidak valid."));
    }

    const sessionToken = this.sessionManager.createSignedToken("cms-admin");
    if (!sessionToken) {
      return this.handleError(
        new ApiError(
          "Konfigurasi keamanan sesi CMS belum tersedia di server.",
          503,
          "SERVICE_UNAVAILABLE",
        ),
      );
    }

    const csrfToken = this.sessionManager.generateCsrfToken();
    const response = this.okNoStore({ authenticated: true, role: "CMS_ADMIN" as const }, 200);
    this.sessionManager.attachSessionCookies(response, sessionToken, csrfToken);
    return response;
  }

  public async handleDelete(request: NextRequest) {
    if (!this.csrfGuard.verifySameOrigin(request)) {
      return this.handleError(DomainError.forbidden("Origin permintaan tidak diizinkan."));
    }

    const session = this.sessionManager.verifySessionFromRequest(request);
    if (session && !this.csrfGuard.verifyDoubleSubmitToken(request)) {
      return this.handleError(DomainError.forbidden("Token CSRF tidak valid."));
    }

    const response = this.okNoStore({ authenticated: false }, 200);
    this.sessionManager.clearSessionCookies(response);
    return response;
  }
}
