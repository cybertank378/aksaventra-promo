import type { NextRequest, NextResponse } from "next/server";
import { type CmsSessionPayload, getCmsSessionManager } from "@/core/auth/cms-session-manager";
import {
  type CustomerSessionPayload,
  getCustomerSessionManager,
} from "@/core/auth/customer-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { DomainError } from "@/core/errors/DomainError";
import type { ApiResponse } from "@/core/types/ApiResponse";
import { HttpResultHandler } from "@/core/utils/HttpResultHandler";

export type CmsMutationAuthorizationResult =
  | { readonly ok: true; readonly session: CmsSessionPayload }
  | { readonly ok: false; readonly response: NextResponse<ApiResponse<never>> };

export type CustomerMutationAuthorizationResult =
  | { readonly ok: true; readonly session: CustomerSessionPayload }
  | { readonly ok: false; readonly response: NextResponse<ApiResponse<never>> };

function extractHost(urlString: string): string | null {
  try {
    return new URL(urlString).host.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Centralized CSRF & Same-Origin guard singleton (ISO/IEC 27001 Annex A.8.28).
 */
export class CsrfGuard {
  private static instance: CsrfGuard | null = null;

  private constructor() {}

  public static getInstance(): CsrfGuard {
    if (!CsrfGuard.instance) {
      CsrfGuard.instance = new CsrfGuard();
    }
    return CsrfGuard.instance;
  }

  public verifySameOrigin(request: NextRequest): boolean {
    const expectedHost = (request.headers.get("host") ?? request.nextUrl.host).toLowerCase();
    if (!expectedHost) {
      return false;
    }

    const originHeader = request.headers.get("origin");
    if (originHeader) {
      const originHost = extractHost(originHeader);
      return originHost !== null && originHost === expectedHost;
    }

    const refererHeader = request.headers.get("referer");
    if (refererHeader) {
      const refererHost = extractHost(refererHeader);
      return refererHost !== null && refererHost === expectedHost;
    }

    return request.headers.get("sec-fetch-site") === "same-origin";
  }

  public verifyDoubleSubmitToken(request: NextRequest): boolean {
    const config = getAppConfig();
    const cookieToken = request.cookies.get(config.cookies.csrfToken)?.value;
    const headerToken = request.headers.get(config.csrfHeaderName);

    if (!cookieToken || !headerToken || cookieToken.length < 32) {
      return false;
    }

    return getCmsSessionManager().safeStringEqual(cookieToken, headerToken);
  }

  public authorizeCmsMutation(request: NextRequest): CmsMutationAuthorizationResult {
    if (!this.verifySameOrigin(request)) {
      return {
        ok: false,
        response: HttpResultHandler.handleError(
          DomainError.forbidden("Origin permintaan tidak diizinkan."),
        ),
      };
    }

    const session = getCmsSessionManager().verifySessionFromRequest(request);
    if (!session) {
      return {
        ok: false,
        response: HttpResultHandler.handleError(
          DomainError.unauthorized("Autentikasi admin CMS diperlukan."),
        ),
      };
    }

    if (!this.verifyDoubleSubmitToken(request)) {
      return {
        ok: false,
        response: HttpResultHandler.handleError(
          DomainError.forbidden("Token CSRF tidak valid atau tidak ditemukan."),
        ),
      };
    }

    return { ok: true, session };
  }

  public authorizeCustomerMutation(request: NextRequest): CustomerMutationAuthorizationResult {
    if (!this.verifySameOrigin(request)) {
      return {
        ok: false,
        response: HttpResultHandler.handleError(
          DomainError.forbidden("Origin permintaan tidak diizinkan."),
        ),
      };
    }

    const session = getCustomerSessionManager().verifySessionFromRequest(request);
    if (!session) {
      return {
        ok: false,
        response: HttpResultHandler.handleError(
          DomainError.unauthorized("Autentikasi akun pelanggan sekolah diperlukan."),
        ),
      };
    }

    if (!this.verifyDoubleSubmitToken(request)) {
      return {
        ok: false,
        response: HttpResultHandler.handleError(
          DomainError.forbidden("Token CSRF tidak valid atau tidak ditemukan."),
        ),
      };
    }

    return { ok: true, session };
  }
}

export function getCsrfGuard(): CsrfGuard {
  return CsrfGuard.getInstance();
}
