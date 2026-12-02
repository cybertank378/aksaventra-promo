import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getCsrfGuard } from "@/core/auth/csrf-guard";
import { getAppConfig } from "@/core/config/app-config";
import { normalizeArgon2idHashEnv } from "@/core/env";

describe("Core Auth Singletons: CmsSessionManager & CsrfGuard (Triple A)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });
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

    it("should decode Base64-encoded Argon2id hashes safely without dotenv-expand corruption", async () => {
      // Arrange
      const manager = getCmsSessionManager();
      const rawHash = await manager.hashPassword("ProdAdmin#2026");
      const base64Hash = Buffer.from(rawHash, "utf8").toString("base64");

      // Act
      const normalized = normalizeArgon2idHashEnv(base64Hash);
      const verified = normalized
        ? await manager.verifyPassword("ProdAdmin#2026", normalized)
        : false;

      // Assert
      expect(normalized).toBe(rawHash);
      expect(verified).toBe(true);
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

    it("should reject expired HMAC-SHA256 session cookies and forged payload claims (ISSUE-09)", () => {
      // Arrange
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-02T08:00:00.000Z"));
      const config = getAppConfig();
      const manager = getCmsSessionManager();
      const validToken = manager.createSignedToken("cms-admin") ?? "";
      const [, validSignature] = validToken.split(".");
      const forgedPayload = Buffer.from(
        JSON.stringify({
          sub: "attacker",
          role: "CMS_ADMIN",
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + 99_999,
        }),
        "utf8",
      ).toString("base64url");
      const forgedToken = `${forgedPayload}.${validSignature ?? ""}`;

      // Act
      const forgedResult = manager.verifySignedToken(forgedToken);
      vi.advanceTimersByTime((config.sessionTtlSeconds + 10) * 1000);
      const expiredTokenResult = manager.verifySignedToken(validToken);
      const expiredRequest = new NextRequest("http://localhost:3000/api/catalog?scope=admin", {
        method: "GET",
        headers: {
          cookie: `${config.cookies.cmsSession}=${validToken}`,
        },
      });
      const expiredRequestResult = manager.verifySessionFromRequest(expiredRequest);

      // Assert
      expect(forgedResult).toBeNull();
      expect(expiredTokenResult).toBeNull();
      expect(expiredRequestResult).toBeNull();
    });
  });
});
