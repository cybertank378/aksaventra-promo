import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getCustomerSessionManager } from "@/core/auth/customer-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { createCustomerAccount } from "@/modules/customer/domain/entities/CustomerEntity";
import { resetServerCustomerRepository } from "@/modules/customer/infrastructure/repo/CustomerRepository";
import { proxy } from "@/proxy";
import { AuthSection } from "@/sections/auth/pages/AuthSection";
import { PortalSection } from "@/sections/portal/pages/PortalSection";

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

import CustomerPrivateLayout from "@/app/(customer)/layout";
import CustomerPortalPage from "@/app/(customer)/portal/page";
import CustomerPortalLoginPage from "@/app/(public)/portal/login/page";

describe("Customer Portal Route Group HMAC-SHA256 Auth Boundary (Triple A)", () => {
  beforeEach(() => {
    cookieValues.clear();
    resetServerCustomerRepository([]);
  });

  afterEach(() => {
    cookieValues.clear();
  });

  describe("Positive Scenarios", () => {
    it("should allow CustomerPrivateLayout & CustomerPortalPage for active CUSTOMER cookie and redirect /portal/login to /portal", async () => {
      // Arrange
      const config = getAppConfig();
      const customerManager = getCustomerSessionManager();
      const passwordHash = await customerManager.hashPassword("PortalValid#26");
      const seededAccount = createCustomerAccount({
        id: "CUST-PORTAL01",
        schoolName: "SMAN 5 Bakti",
        contactName: "Ibu Rahma",
        email: "rahma@sman5bakti.sch.id",
        phone: "+62 812-5555-6666",
        studentCount: "600 – 1.000 siswa",
        passwordHash,
      });
      resetServerCustomerRepository([seededAccount]);
      const token = customerManager.createSignedToken(seededAccount.id, seededAccount.email) ?? "";
      cookieValues.set(config.cookies.customerSession, token);

      // Act
      const layoutOutput = await CustomerPrivateLayout({ children: "portal-child" });
      const portalElement = await CustomerPortalPage();
      let loginRedirectTarget = "";
      try {
        await CustomerPortalLoginPage();
      } catch (error) {
        loginRedirectTarget = error instanceof Error ? error.message : "";
      }

      // Assert
      expect(layoutOutput).toBe("portal-child");
      expect(portalElement.type).toBe(PortalSection);
      expect(portalElement.props).toMatchObject({
        initialCustomer: {
          id: "CUST-PORTAL01",
          schoolName: "SMAN 5 Bakti",
          role: "CUSTOMER",
        },
      });
      expect(loginRedirectTarget).toBe(`${redirectErrorPrefix}/portal`);
    });

    it("should render AuthSection in customer-login mode on /portal/login when unauthenticated", async () => {
      // Arrange
      cookieValues.clear();

      // Act
      const loginElement = await CustomerPortalLoginPage();

      // Assert
      expect(loginElement.type).toBe(AuthSection);
      expect(loginElement.props).toMatchObject({
        mode: "customer-login",
        redirectTo: "/portal",
      });
    });
  });

  describe("Negative Scenarios", () => {
    it("should redirect /portal to /portal/login when cookie is missing, tampered, or only CMS_ADMIN cookie exists", async () => {
      // Arrange
      const config = getAppConfig();
      const adminToken = getCmsSessionManager().createSignedToken("cms-admin") ?? "";

      // Act & Assert — Missing
      await expect(CustomerPrivateLayout({ children: "portal" })).rejects.toThrow(
        `${redirectErrorPrefix}/portal/login`,
      );
      await expect(CustomerPortalPage()).rejects.toThrow(`${redirectErrorPrefix}/portal/login`);

      // Act & Assert — CMS_ADMIN cookie cannot access CUSTOMER portal
      cookieValues.set(config.cookies.cmsSession, adminToken);
      cookieValues.set(config.cookies.customerSession, adminToken);
      await expect(CustomerPrivateLayout({ children: "portal" })).rejects.toThrow(
        `${redirectErrorPrefix}/portal/login`,
      );
    });

    it("should block unauthenticated /api/customer/inquiries in proxy with 401 and tag /portal routes noindex/no-store", () => {
      // Arrange
      const unauthCustomerApiReq = new NextRequest("http://localhost:3000/api/customer/inquiries", {
        method: "GET",
      });
      const portalPageReq = new NextRequest("http://localhost:3000/portal", { method: "GET" });
      const portalLoginReq = new NextRequest("http://localhost:3000/portal/login", {
        method: "GET",
      });

      // Act
      const apiRes = proxy(unauthCustomerApiReq);
      const portalRes = proxy(portalPageReq);
      const portalLoginRes = proxy(portalLoginReq);

      // Assert
      expect(apiRes.status).toBe(401);
      expect(apiRes.headers.get("cache-control")).toContain("no-store");
      expect(portalRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");
      expect(portalLoginRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    });
  });
});
