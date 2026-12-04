import type { NextRequest } from "next/server";
import type { CsrfGuard } from "@/core/auth/csrf-guard";
import type { CustomerSessionManager } from "@/core/auth/customer-session-manager";
import { BaseController } from "@/core/base/BaseController";
import type { AppConfigService } from "@/core/config/app-config";
import { ApiError } from "@/core/errors/ApiError";
import { DomainError } from "@/core/errors/DomainError";
import type { CustomerService } from "@/modules/customer/application/services/CustomerService";
import { toCustomerAccountPublicDTO } from "@/modules/customer/domain/mappers/CustomerMapper";
import { customerAuthRequestSchema } from "@/modules/customer/infrastructure/validators/customer.validator";

export interface CustomerControllerDeps {
  readonly customerService: CustomerService;
  readonly sessionManager: CustomerSessionManager;
  readonly csrfGuard: CsrfGuard;
  readonly appConfig: AppConfigService;
}

/**
 * Primary HTTP Controller for /api/customer/auth (ISO/IEC 27001 Annex A.5.15, A.8.5, A.8.28).
 */
export class CustomerController extends BaseController {
  private readonly customerService: CustomerService;
  private readonly sessionManager: CustomerSessionManager;
  private readonly csrfGuard: CsrfGuard;
  private readonly appConfig: AppConfigService;

  public constructor(deps: CustomerControllerDeps) {
    super();
    this.customerService = deps.customerService;
    this.sessionManager = deps.sessionManager;
    this.csrfGuard = deps.csrfGuard;
    this.appConfig = deps.appConfig;
  }

  public async handleGet(request: NextRequest) {
    const session = this.sessionManager.verifySessionFromRequest(request);
    if (!session) {
      return this.okNoStore({ authenticated: false }, 200);
    }

    try {
      const account = await this.customerService.getActiveById(session.sub);
      if (!account) {
        return this.okNoStore({ authenticated: false }, 200);
      }

      const csrfToken = request.cookies.get(this.appConfig.cookies.csrfToken)?.value;
      return this.okNoStore(
        {
          authenticated: true,
          role: "CUSTOMER" as const,
          customer: toCustomerAccountPublicDTO(account),
          csrfConfigured: Boolean(csrfToken),
        },
        200,
      );
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async handlePost(request: NextRequest) {
    if (!this.csrfGuard.verifySameOrigin(request)) {
      return this.handleError(DomainError.forbidden("Origin permintaan tidak diizinkan."));
    }

    const bodyResult = await this.parseJsonBody(
      request,
      "Format JSON autentikasi pelanggan tidak valid.",
    );
    if (!bodyResult.ok) {
      return bodyResult.response;
    }

    const parsed = customerAuthRequestSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return this.handleError(
        DomainError.badRequest(
          parsed.error.issues[0]?.message ?? "Data autentikasi pelanggan tidak valid.",
        ),
      );
    }

    try {
      const payload = parsed.data;
      const isRegister = payload.action === "register";
      const account =
        payload.action === "register"
          ? await this.customerService.register({
              schoolName: payload.schoolName,
              contactName: payload.contactName,
              email: payload.email,
              phone: payload.phone,
              studentCount: payload.studentCount,
              password: payload.password,
            })
          : await this.customerService.authenticate({
              email: payload.email,
              password: payload.password,
            });

      const sessionToken = this.sessionManager.createSignedToken(account.id, account.email);
      if (!sessionToken) {
        return this.handleError(
          new ApiError(
            "Konfigurasi keamanan sesi portal pelanggan belum tersedia di server.",
            503,
            "SERVICE_UNAVAILABLE",
          ),
        );
      }

      const existingCsrf = request.cookies.get(this.appConfig.cookies.csrfToken)?.value;
      const csrfToken =
        existingCsrf && existingCsrf.length >= 32
          ? existingCsrf
          : this.sessionManager.generateCsrfToken();

      const response = this.okNoStore(
        {
          authenticated: true,
          role: "CUSTOMER" as const,
          customer: toCustomerAccountPublicDTO(account),
        },
        isRegister ? 201 : 200,
      );
      this.sessionManager.attachSessionCookies(response, sessionToken, csrfToken);
      return response;
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async handleDelete(request: NextRequest) {
    if (!this.csrfGuard.verifySameOrigin(request)) {
      return this.handleError(DomainError.forbidden("Origin permintaan tidak diizinkan."));
    }

    const session = this.sessionManager.verifySessionFromRequest(request);
    if (session && !this.csrfGuard.verifyDoubleSubmitToken(request)) {
      return this.handleError(DomainError.forbidden("Token CSRF tidak valid."));
    }

    const hasActiveAdminCookie = Boolean(
      request.cookies.get(this.appConfig.cookies.cmsSession)?.value,
    );
    const response = this.okNoStore({ authenticated: false }, 200);
    this.sessionManager.clearSessionCookies(response, hasActiveAdminCookie);
    return response;
  }
}
