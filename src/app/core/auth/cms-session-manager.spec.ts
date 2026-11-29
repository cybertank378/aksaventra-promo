import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { getCmsSessionManager } from "@/app/core/auth/cms-session-manager";
import { getCsrfGuard } from "@/app/core/auth/csrf-guard";
import { getAppConfig } from "@/app/core/config/app-config";

describe("Core Auth Singletons: CmsSessionManager & CsrfGuard (Triple A)", () => {
  describe("Positive Scenarios", () => {
    it("should return identical singleton instances and verify Argon2id hashes & HMAC-SHA256 tokens", async () => {
      // Arrange
      const managerA = getCmsSessionManager();
      const managerB = getCmsSessionManager();
      const plainPassword = "StrongSchoolAdmin#2026";
      const hashed = await managerA.hashPassword(plainPassword);
      const token = managerA.createSignedToken("cms-admin");

      // Act
      const verifiedPassword = await managerB.verifyPassword(plainPassword, hashed);
      const verifiedSession = managerB.verifySignedToken(token ?? undefined);

      // Assert
      expect(managerA).toBe(managerB);
      expect(hashed.startsWith("$argon2id$")).toBe(true);
      expect(verifiedPassword).toBe(true);
      expect(verifiedSession?.role).toBe("CMS_ADMIN");
      expect(verifiedSession?.sub).toBe("cms-admin");
    });

    it("should authorize same-origin requests with valid session cookie and matching CSRF token", () => {
      // Arrange
      const config = getAppConfig();
      const sessionManager = getCmsSessionManager();
      const csrfGuard = getCsrfGuard();
      const sessionToken = sessionManager.createSignedToken("cms-admin") ?? "";
      const csrfToken = sessionManager.generateCsrfToken();

      const request = new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          [config.csrfHeaderName]: csrfToken,
          cookie: `${config.cookies.cmsSession}=${sessionToken}; ${config.cookies.csrfToken}=${csrfToken}`,
        },
      });

      // Act
      const result = csrfGuard.authorizeCmsMutation(request);

      // Assert
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.session.role).toBe("CMS_ADMIN");
      }
    });
  });

  describe("Negative Scenarios", () => {
    it("should reject mismatched passwords, weak non-Argon2id hashes, and tampered tokens", async () => {
      // Arrange
      const manager = getCmsSessionManager();
      const validHash = await manager.hashPassword("CorrectAdmin#2026");
      const weakLegacyHash = "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8";
      const token = manager.createSignedToken("cms-admin") ?? "";
      const tamperedToken = `${token}tampered`;

      // Act
      const wrongPassword = await manager.verifyPassword("WrongPassword#2026", validHash);
      const weakHashRejected = await manager.verifyPassword("password", weakLegacyHash);
      const tamperedSession = manager.verifySignedToken(tamperedToken);

      // Assert
      expect(wrongPassword).toBe(false);
      expect(weakHashRejected).toBe(false);
      expect(tamperedSession).toBeNull();
    });

    it("should block cross-origin requests and mismatched CSRF tokens with 403", () => {
      // Arrange
      const config = getAppConfig();
      const sessionManager = getCmsSessionManager();
      const csrfGuard = getCsrfGuard();
      const sessionToken = sessionManager.createSignedToken("cms-admin") ?? "";
      const csrfToken = sessionManager.generateCsrfToken();

      const crossOriginReq = new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "https://evil.example.com",
          [config.csrfHeaderName]: csrfToken,
          cookie: `${config.cookies.cmsSession}=${sessionToken}; ${config.cookies.csrfToken}=${csrfToken}`,
        },
      });

      const badCsrfReq = new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          [config.csrfHeaderName]: "invalid-csrf-token",
          cookie: `${config.cookies.cmsSession}=${sessionToken}; ${config.cookies.csrfToken}=${csrfToken}`,
        },
      });

      // Act
      const crossOriginResult = csrfGuard.authorizeCmsMutation(crossOriginReq);
      const badCsrfResult = csrfGuard.authorizeCmsMutation(badCsrfReq);

      // Assert
      expect(crossOriginResult.ok).toBe(false);
      if (!crossOriginResult.ok) {
        expect(crossOriginResult.response.status).toBe(403);
      }
      expect(badCsrfResult.ok).toBe(false);
      if (!badCsrfResult.ok) {
        expect(badCsrfResult.response.status).toBe(403);
      }
    });
  });
});
