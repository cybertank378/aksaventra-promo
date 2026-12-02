import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { DELETE, GET, POST } from "@/app/api/auth/session/route";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getAppConfig } from "@/core/config/app-config";

describe("Auth Session API Route -> _factory -> AuthSessionController (Triple A)", () => {
  describe("Positive Scenarios", () => {
    it("should return authenticated false when no cookie exists and allow valid login + CSRF-verified logout", async () => {
      // Arrange
      const config = getAppConfig();
      const unauthGetReq = new NextRequest("http://localhost:3000/api/auth/session", {
        method: "GET",
      });
      const loginReq = new NextRequest("http://localhost:3000/api/auth/session", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          email: "admin@aksaventra.sch.id",
          password: "Aksaventra#2026",
        }),
      });

      // Act
      const unauthGetRes = await GET(unauthGetReq);
      const unauthBody = (await unauthGetRes.json()) as { authenticated: boolean };
      const loginRes = await POST(loginReq);
      const loginBody = (await loginRes.json()) as { authenticated: boolean; role: string };
      const sessionCookie = loginRes.cookies.get(config.cookies.cmsSession)?.value ?? "";
      const csrfCookie = loginRes.cookies.get(config.cookies.csrfToken)?.value ?? "";

      const authGetReq = new NextRequest("http://localhost:3000/api/auth/session", {
        method: "GET",
        headers: {
          cookie: `${config.cookies.cmsSession}=${sessionCookie}; ${config.cookies.csrfToken}=${csrfCookie}`,
        },
      });
      const authGetRes = await GET(authGetReq);
      const authGetBody = (await authGetRes.json()) as {
        authenticated: boolean;
        role: string;
        csrfConfigured: boolean;
      };

      const logoutReq = new NextRequest("http://localhost:3000/api/auth/session", {
        method: "DELETE",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          [config.csrfHeaderName]: csrfCookie,
          cookie: `${config.cookies.cmsSession}=${sessionCookie}; ${config.cookies.csrfToken}=${csrfCookie}`,
        },
      });
      const logoutRes = await DELETE(logoutReq);
      const logoutBody = (await logoutRes.json()) as { authenticated: boolean };

      // Assert
      expect(unauthGetRes.status).toBe(200);
      expect(unauthBody.authenticated).toBe(false);
      expect(loginRes.status).toBe(200);
      expect(loginBody).toEqual({ authenticated: true, role: "CMS_ADMIN" });
      expect(sessionCookie.includes(".")).toBe(true);
      expect(csrfCookie.length).toBeGreaterThanOrEqual(32);
      expect(authGetRes.status).toBe(200);
      expect(authGetBody).toEqual({
        authenticated: true,
        role: "CMS_ADMIN",
        csrfConfigured: true,
      });
      expect(logoutRes.status).toBe(200);
      expect(logoutBody.authenticated).toBe(false);
    });
  });

  describe("Negative Scenarios", () => {
    it("should reject cross-origin POST login (403), invalid credentials (401), and CSRF-missing DELETE logout (403)", async () => {
      // Arrange
      const config = getAppConfig();
      const manager = getCmsSessionManager();
      const sessionToken = manager.createSignedToken("cms-admin") ?? "";
      const csrfToken = manager.generateCsrfToken();

      const crossOriginLoginReq = new NextRequest("http://localhost:3000/api/auth/session", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "https://evil.example.invalid",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          email: "admin@aksaventra.sch.id",
          password: "Aksaventra#2026",
        }),
      });

      const wrongPasswordReq = new NextRequest("http://localhost:3000/api/auth/session", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          email: "admin@aksaventra.sch.id",
          password: "WrongPassword#999",
        }),
      });

      const missingCsrfLogoutReq = new NextRequest("http://localhost:3000/api/auth/session", {
        method: "DELETE",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          cookie: `${config.cookies.cmsSession}=${sessionToken}; ${config.cookies.csrfToken}=${csrfToken}`,
        },
      });

      // Act
      const crossOriginRes = await POST(crossOriginLoginReq);
      const wrongPasswordRes = await POST(wrongPasswordReq);
      const missingCsrfLogoutRes = await DELETE(missingCsrfLogoutReq);

      // Assert
      expect(crossOriginRes.status).toBe(403);
      expect(wrongPasswordRes.status).toBe(401);
      expect(missingCsrfLogoutRes.status).toBe(403);
    });
  });
});
