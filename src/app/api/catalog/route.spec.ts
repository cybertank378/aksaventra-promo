import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it } from "vitest";
import { DELETE, GET, POST, PUT } from "@/app/api/catalog/route";
import { getCmsSessionManager } from "@/app/core/auth/cms-session-manager";
import { getAppConfig } from "@/app/core/config/app-config";
import { resetServerCatalogRepository } from "@/modules/catalog/infrastructure/adapters/in-memory-catalog-adapter";
import { getServerAuditLogger } from "@/modules/catalog/infrastructure/adapters/structured-audit-logger";

function createAuthorizedRequest(
  url: string,
  method: "GET" | "POST" | "PUT" | "DELETE",
  body?: unknown,
): NextRequest {
  const config = getAppConfig();
  const sessionManager = getCmsSessionManager();
  const sessionToken = sessionManager.createSignedToken("cms-admin");
  const csrfToken = sessionManager.generateCsrfToken();

  if (!sessionToken) {
    throw new Error("Failed to generate test session token.");
  }

  return new NextRequest(url, {
    method,
    headers: {
      host: "localhost:3000",
      origin: "http://localhost:3000",
      "content-type": "application/json",
      [config.csrfHeaderName]: csrfToken,
      cookie: `${config.cookies.cmsSession}=${sessionToken}; ${config.cookies.csrfToken}=${csrfToken}`,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe("Catalog API Route Security & Persistence Boundary (Triple A)", () => {
  beforeEach(() => {
    resetServerCatalogRepository();
    getServerAuditLogger().clear();
  });

  describe("Positive Scenarios", () => {
    it("should return only PUBLISHED catalog items on public GET /api/catalog", async () => {
      // Arrange
      const request = new NextRequest("http://localhost:3000/api/catalog", {
        method: "GET",
      });

      // Act
      const response = await GET(request);
      const payload = (await response.json()) as {
        products: Array<{ status: string }>;
        services: Array<{ id: string; status: string }>;
        pricingPlans: Array<{ status: string }>;
      };

      // Assert
      expect(response.status).toBe(200);
      expect(payload.products).toHaveLength(3);
      expect(payload.services.every((service) => service.status === "PUBLISHED")).toBe(true);
      expect(payload.services.some((service) => service.id === "svc-audit-lab-draft")).toBe(false);
    });

    it("should allow authenticated admin POST, PUT, and DELETE mutations with valid CSRF and same-origin", async () => {
      // Arrange
      const createRequest = createAuthorizedRequest("http://localhost:3000/api/catalog", "POST", {
        kind: "service",
        id: "svc-e2e-anbk",
        name: "Jasa Pendampingan Asesmen Nasional",
        category: "MAINTENANCE",
        shortDescription: "Pendampingan teknis operator dan server selama ujian nasional.",
        estimatedDuration: "3 Hari Kerja",
        priceAmount: 1_200_000,
        currency: "IDR",
        status: "PUBLISHED",
      });

      // Act
      const createResponse = await POST(createRequest);
      const publicAfterCreate = await GET(new NextRequest("http://localhost:3000/api/catalog"));
      const publicBodyAfterCreate = (await publicAfterCreate.json()) as {
        services: Array<{ id: string }>;
      };

      const updateRequest = createAuthorizedRequest("http://localhost:3000/api/catalog", "PUT", {
        kind: "service",
        id: "svc-e2e-anbk",
        status: "DRAFT",
      });
      const updateResponse = await PUT(updateRequest);

      const publicAfterDraft = await GET(new NextRequest("http://localhost:3000/api/catalog"));
      const publicBodyAfterDraft = (await publicAfterDraft.json()) as {
        services: Array<{ id: string }>;
      };

      const deleteRequest = createAuthorizedRequest("http://localhost:3000/api/catalog", "DELETE", {
        kind: "service",
        id: "svc-e2e-anbk",
      });
      const deleteResponse = await DELETE(deleteRequest);

      // Assert
      expect(createResponse.status).toBe(201);
      expect(publicBodyAfterCreate.services.some((s) => s.id === "svc-e2e-anbk")).toBe(true);
      expect(updateResponse.status).toBe(200);
      expect(publicBodyAfterDraft.services.some((s) => s.id === "svc-e2e-anbk")).toBe(false);
      expect(deleteResponse.status).toBe(200);
      expect(getServerAuditLogger().getRecentEntries(10)).toHaveLength(3);
    });
  });

  describe("Negative Scenarios", () => {
    it("should return 401 Unauthorized for unauthenticated admin scope or POST mutation", async () => {
      // Arrange
      const adminGetReq = new NextRequest("http://localhost:3000/api/catalog?scope=admin", {
        method: "GET",
      });
      const unauthPostReq = new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "content-type": "application/json",
        },
        body: JSON.stringify({ kind: "service", name: "Unauthorized" }),
      });

      // Act
      const adminGetRes = await GET(adminGetReq);
      const unauthPostRes = await POST(unauthPostReq);

      // Assert
      expect(adminGetRes.status).toBe(401);
      expect(unauthPostRes.status).toBe(401);
    });

    it("should return 403 Forbidden when Origin is cross-site or CSRF token is mismatched", async () => {
      // Arrange
      const config = getAppConfig();
      const sessionManager = getCmsSessionManager();
      const sessionToken = sessionManager.createSignedToken("cms-admin") ?? "";
      const csrfToken = sessionManager.generateCsrfToken();

      const crossOriginReq = new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "https://evil.example.com",
          "content-type": "application/json",
          [config.csrfHeaderName]: csrfToken,
          cookie: `${config.cookies.cmsSession}=${sessionToken}; ${config.cookies.csrfToken}=${csrfToken}`,
        },
        body: JSON.stringify({ kind: "service" }),
      });

      const badCsrfReq = new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "content-type": "application/json",
          [config.csrfHeaderName]: "invalid-csrf-token",
          cookie: `${config.cookies.cmsSession}=${sessionToken}; ${config.cookies.csrfToken}=${csrfToken}`,
        },
        body: JSON.stringify({ kind: "service" }),
      });

      // Act
      const crossOriginRes = await POST(crossOriginReq);
      const badCsrfRes = await POST(badCsrfReq);

      // Assert
      expect(crossOriginRes.status).toBe(403);
      expect(badCsrfRes.status).toBe(403);
    });

    it("should return 400 Bad Request when authenticated POST sends negative price", async () => {
      // Arrange
      const invalidReq = createAuthorizedRequest("http://localhost:3000/api/catalog", "POST", {
        kind: "pricing",
        name: "Paket Negatif API",
        schoolTarget: "< 300 siswa",
        description: "Deskripsi paket dengan nominal negatif.",
        priceAmount: -50_000,
        currency: "IDR",
        billingCycle: "SEMESTER",
        features: ["Fitur Uji"],
      });

      // Act
      const response = await POST(invalidReq);

      // Assert
      expect(response.status).toBe(400);
    });
  });
});
