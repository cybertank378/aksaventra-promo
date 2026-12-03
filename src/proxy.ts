import { type NextRequest, NextResponse } from "next/server";
import { getAppConfig } from "@/core/config/app-config";

function applyPrivateNoStoreHeaders(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

function isProtectedApiRequest(request: NextRequest): boolean {
  const { pathname, searchParams } = request.nextUrl;
  const method = request.method.toUpperCase();

  if (pathname === "/api/catalog" || pathname.startsWith("/api/catalog/")) {
    if (method === "GET") {
      return searchParams.get("scope") === "admin";
    }
    return method === "POST" || method === "PUT" || method === "DELETE";
  }

  if (pathname === "/api/inquiry" || pathname.startsWith("/api/inquiry/")) {
    return method === "GET" || method === "PUT" || method === "DELETE";
  }

  return false;
}

function isProtectedCustomerApiRequest(request: NextRequest): boolean {
  const { pathname } = request.nextUrl;
  return pathname === "/api/customer/inquiries" || pathname.startsWith("/api/customer/inquiries/");
}

/**
 * Next.js 16 Proxy boundary (ISO/IEC 27001 Annex A.5.15, A.8.5, A.8.28).
 * Enforces no-store/noindex headers on /admin, /login, /portal, & API routes and rejects protected API calls
 * that lack a structurally valid role-specific session cookie before invoking route handlers.
 * Full cryptographic HMAC-SHA256 & CSRF verification is enforced in (private)/layout.tsx,
 * (customer)/layout.tsx, Server Components, and API Controllers.
 */
export function proxy(request: NextRequest): NextResponse {
  const config = getAppConfig();

  if (isProtectedApiRequest(request)) {
    const rawCookie = request.cookies.get(config.cookies.cmsSession)?.value;
    if (!rawCookie?.includes(".")) {
      const unauthorized = NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Autentikasi admin CMS diperlukan.",
          },
        },
        { status: 401 },
      );
      return applyPrivateNoStoreHeaders(unauthorized);
    }
  }

  if (isProtectedCustomerApiRequest(request)) {
    const rawCustomerCookie = request.cookies.get(config.cookies.customerSession)?.value;
    if (!rawCustomerCookie?.includes(".")) {
      const unauthorized = NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Autentikasi akun pelanggan sekolah diperlukan.",
          },
        },
        { status: 401 },
      );
      return applyPrivateNoStoreHeaders(unauthorized);
    }
  }

  return applyPrivateNoStoreHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/login/:path*",
    "/portal/:path*",
    "/api/catalog/:path*",
    "/api/inquiry/:path*",
    "/api/auth/:path*",
    "/api/customer/:path*",
  ],
};
