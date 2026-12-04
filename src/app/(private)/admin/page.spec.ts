import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { proxy } from "@/proxy";
import { AuthSection } from "@/sections/auth/pages/AuthSection";
import { CmsSection } from "@/sections/cms/pages/CmsSection";

const cookieValues = new Map<string, string>();
const redirectErrorPrefix = "NEXT_REDIRECT:";

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => {
      const value = cookieValues.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
  })),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((destination: string) => {
    throw new Error(`${redirectErrorPrefix}${destination}`);
  }),
}));

import PrivateAdminPage from "@/app/(private)/admin/page";
import PrivateLayout from "@/app/(private)/layout";
import PublicLoginPage from "@/app/(public)/login/page";

describe("Private/Public Route Group HMAC-SHA256 Auth Boundary (Triple A)", () => {
  afterEach(() => {
    cookieValues.clear();
    vi.useRealTimers();
  });

  describe("Positive Scenarios", () => {
    it("should allow PrivateLayout & PrivateAdminPage when a valid HMAC-SHA256 CMS_ADMIN cookie exists and redirect /login to /admin", async () => {
      // Arrange
      const config = getAppConfig();
      const validToken = getCmsSessionManager().createSignedToken("cms-admin") ?? "";
      cookieValues.set(config.cookies.cmsSession, validToken);

      // Act
      const layoutOutput = await PrivateLayout({ children: "private-child" });
      const adminElement = await PrivateAdminPage();
      let loginRedirectTarget = "";
      try {
        await PublicLoginPage();
      } catch (error) {
        loginRedirectTarget = error instanceof Error ? error.message : "";
      }

      // Assert
      expect(layoutOutput).toBe("private-child");
      expect(adminElement.type).toBe(CmsSection);
      expect(adminElement.props).toMatchObject({
        initialSession: {
          authenticated: true,
          role: "CMS_ADMIN",
        },
      });
      expect(loginRedirectTarget).toBe(`${redirectErrorPrefix}/admin`);
    });

    it("should render AuthSection in admin-login mode on /login when no session cookie is present", async () => {
      // Arrange
      cookieValues.clear();

      // Act
      const loginElement = await PublicLoginPage();

      // Assert
      expect(loginElement.type).toBe(AuthSection);
      expect(loginElement.props).toMatchObject({
        mode: "admin-login",
        redirectTo: "/admin",
      });
    });
  });

  describe("Negative Scenarios", () => {
    it("should redirect PrivateLayout & PrivateAdminPage to /login when session cookie is missing, tampered, or expired", async () => {
      // Arrange
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-03T02:00:00.000Z"));
      const config = getAppConfig();
      const validToken = getCmsSessionManager().createSignedToken("cms-admin") ?? "";

      // Act — Missing cookie
      cookieValues.clear();
      await expect(PrivateLayout({ children: "secret" })).rejects.toThrow(
        `${redirectErrorPrefix}/login`,
      );
      await expect(PrivateAdminPage()).rejects.toThrow(`${redirectErrorPrefix}/login`);

      // Act — Tampered cookie
      cookieValues.set(config.cookies.cmsSession, `${validToken}tampered`);
      await expect(PrivateLayout({ children: "secret" })).rejects.toThrow(
        `${redirectErrorPrefix}/login`,
      );

      // Act — Expired cookie
      cookieValues.set(config.cookies.cmsSession, validToken);
      vi.advanceTimersByTime((config.sessionTtlSeconds + 30) * 1000);
      await expect(PrivateAdminPage()).rejects.toThrow(`${redirectErrorPrefix}/login`);
    });

    it("should block unauthenticated protected API requests in Next.js 16 proxy with no-store headers and tag /admin & /login noindex", () => {
      // Arrange
      const unauthAdminCatalogReq = new NextRequest(
        "http://localhost:3000/api/catalog?scope=admin",
        { method: "GET" },
      );
      const unauthInquiryGetReq = new NextRequest("http://localhost:3000/api/inquiry", {
        method: "GET",
      });
      const publicInquiryPostReq = new NextRequest("http://localhost:3000/api/inquiry", {
        method: "POST",
      });
      const adminPageReq = new NextRequest("http://localhost:3000/admin", { method: "GET" });
      const loginPageReq = new NextRequest("http://localhost:3000/login", { method: "GET" });

      // Act
      const adminCatalogRes = proxy(unauthAdminCatalogReq);
      const inquiryGetRes = proxy(unauthInquiryGetReq);
      const publicInquiryRes = proxy(publicInquiryPostReq);
      const adminPageRes = proxy(adminPageReq);
      const loginPageRes = proxy(loginPageReq);

      // Assert
      expect(adminCatalogRes.status).toBe(401);
      expect(adminCatalogRes.headers.get("cache-control")).toContain("no-store");
      expect(inquiryGetRes.status).toBe(401);
      expect(publicInquiryRes.status).toBe(200);
      expect(adminPageRes.headers.get("cache-control")).toContain("no-store");
      expect(adminPageRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");
      expect(loginPageRes.headers.get("cache-control")).toContain("no-store");
      expect(loginPageRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    });
  });
});
