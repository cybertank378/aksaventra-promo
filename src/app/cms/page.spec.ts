import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { proxy } from "@/proxy";
import { CmsDashboardSection } from "@/sections/cms/components/cms-dashboard-section";
import { CmsLoginView } from "@/sections/cms/components/cms-login-view";

const cookieValues = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => {
      const value = cookieValues.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
  })),
}));

import CmsAdminPage from "@/app/cms/page";

describe("CMS Server Component HMAC-SHA256 Auth Boundary (ISSUE-09, Triple A)", () => {
  afterEach(() => {
    cookieValues.clear();
    vi.useRealTimers();
  });

  describe("Positive Scenarios", () => {
    it("should render CmsDashboardSection when a valid HMAC-SHA256 CMS_ADMIN cookie is present", async () => {
      // Arrange
      const config = getAppConfig();
      const validToken = getCmsSessionManager().createSignedToken("cms-admin") ?? "";
      cookieValues.set(config.cookies.cmsSession, validToken);

      // Act
      const element = await CmsAdminPage();

      // Assert
      expect(element.type).toBe(CmsDashboardSection);
      expect(element.props).toMatchObject({
        initialSession: {
          authenticated: true,
          role: "CMS_ADMIN",
        },
      });
    });
  });

  describe("Negative Scenarios", () => {
    it("should render ONLY CmsLoginView when session cookie is missing, tampered, or expired", async () => {
      // Arrange
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-02T09:00:00.000Z"));
      const config = getAppConfig();
      const manager = getCmsSessionManager();
      const validToken = manager.createSignedToken("cms-admin") ?? "";

      // Act — Case 1: Missing cookie
      cookieValues.clear();
      const missingElement = await CmsAdminPage();

      // Act — Case 2: Tampered cookie
      cookieValues.set(config.cookies.cmsSession, `${validToken}tampered`);
      const tamperedElement = await CmsAdminPage();

      // Act — Case 3: Expired cookie
      cookieValues.set(config.cookies.cmsSession, validToken);
      vi.advanceTimersByTime((config.sessionTtlSeconds + 30) * 1000);
      const expiredElement = await CmsAdminPage();

      // Assert
      expect(missingElement.type).toBe(CmsLoginView);
      expect(tamperedElement.type).toBe(CmsLoginView);
      expect(expiredElement.type).toBe(CmsLoginView);
    });

    it("should block unauthenticated protected API requests in Next.js 16 proxy with no-store headers while permitting public routes", () => {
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
      const cmsPageReq = new NextRequest("http://localhost:3000/cms", {
        method: "GET",
      });

      // Act
      const adminCatalogRes = proxy(unauthAdminCatalogReq);
      const inquiryGetRes = proxy(unauthInquiryGetReq);
      const publicInquiryRes = proxy(publicInquiryPostReq);
      const cmsPageRes = proxy(cmsPageReq);

      // Assert
      expect(adminCatalogRes.status).toBe(401);
      expect(adminCatalogRes.headers.get("cache-control")).toContain("no-store");
      expect(inquiryGetRes.status).toBe(401);
      expect(publicInquiryRes.status).toBe(200);
      expect(cmsPageRes.headers.get("cache-control")).toContain("no-store");
      expect(cmsPageRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    });
  });
});
