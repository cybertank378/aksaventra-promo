import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it } from "vitest";
import { GET, POST, PUT } from "@/app/api/inquiry/route";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { resetServerInquiryRepository } from "@/modules/inquiry/infrastructure/adapters/in-memory-inquiry-adapter";
import { getServerInquiryAuditLogger } from "@/modules/inquiry/infrastructure/adapters/structured-inquiry-audit-logger";

function createAuthenticatedInquiryRequest(
  method: "GET" | "PUT",
  body?: unknown,
  overrideCsrfHeader?: string,
): NextRequest {
  const config = getAppConfig();
  const manager = getCmsSessionManager();
  const sessionToken = manager.createSignedToken("cms-admin") ?? "";
  const csrfToken = manager.generateCsrfToken();

  return new NextRequest("http://localhost:3000/api/inquiry", {
    method,
    headers: {
      host: "localhost:3000",
      origin: "http://localhost:3000",
      "content-type": "application/json",
      [config.csrfHeaderName]: overrideCsrfHeader ?? csrfToken,
      cookie: `${config.cookies.cmsSession}=${sessionToken}; ${config.cookies.csrfToken}=${csrfToken}`,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe("Inquiry API Route Security & State Transition Boundary (Triple A)", () => {
  beforeEach(() => {
    resetServerInquiryRepository();
    getServerInquiryAuditLogger().clear();
  });

  describe("Positive Scenarios", () => {
    it("should accept valid same-origin POST inquiry, allow authenticated GET inbox, and allow authenticated CSRF PUT status update", async () => {
      // Arrange
      const submitReq = new NextRequest("http://localhost:3000/api/inquiry", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          schoolName: "SMAN 3 Nusantara",
          contactName: "Bapak Hendra",
          email: "admin@sman3nusantara.sch.id",
          phone: "+62 812-8888-9999",
          studentCount: "500 siswa",
          topic: "Penawaran Paket Standar 500 Concurrent",
          notes: "Mohon jadwal demo CBT.",
        }),
      });

      // Act
      const postRes = await POST(submitReq);
      const postBody = (await postRes.json()) as { referenceId: string; status: string };
      const getRes = await GET(createAuthenticatedInquiryRequest("GET"));
      const getBody = (await getRes.json()) as {
        inquiries: Array<{ id: string; status: string }>;
      };
      const putRes = await PUT(
        createAuthenticatedInquiryRequest("PUT", {
          id: postBody.referenceId,
          status: "DEMO_SCHEDULED",
        }),
      );
      const putBody = (await putRes.json()) as { id: string; status: string };

      // Assert
      expect(postRes.status).toBe(201);
      expect(postBody.referenceId.startsWith("INQ-")).toBe(true);
      expect(getRes.status).toBe(200);
      expect(getRes.headers.get("cache-control")).toBe("no-store");
      expect(getBody.inquiries.some((item) => item.id === postBody.referenceId)).toBe(true);
      expect(putRes.status).toBe(200);
      expect(putBody.status).toBe("DEMO_SCHEDULED");
    });
  });

  describe("Negative Scenarios", () => {
    it("should reject unauthenticated GET/PUT inquiry requests with 401 and CSRF bypass with 403", async () => {
      // Arrange
      const unauthGetReq = new NextRequest("http://localhost:3000/api/inquiry", { method: "GET" });
      const unauthPutReq = new NextRequest("http://localhost:3000/api/inquiry", {
        method: "PUT",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "content-type": "application/json",
        },
        body: JSON.stringify({ id: "INQ-SMAN4BDG", status: "CONTACTED" }),
      });
      const badCsrfPutReq = createAuthenticatedInquiryRequest(
        "PUT",
        { id: "INQ-SMAN4BDG", status: "CONTACTED" },
        "forged-csrf-token",
      );

      // Act
      const unauthGetRes = await GET(unauthGetReq);
      const unauthPutRes = await PUT(unauthPutReq);
      const badCsrfPutRes = await PUT(badCsrfPutReq);

      // Assert
      expect(unauthGetRes.status).toBe(401);
      expect(unauthPutRes.status).toBe(401);
      expect(badCsrfPutRes.status).toBe(403);
    });

    it("should reject cross-origin POST inquiry (403) and illegal transition from CLOSED back to NEW (400)", async () => {
      // Arrange
      const crossOriginPostReq = new NextRequest("http://localhost:3000/api/inquiry", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "https://attacker.invalid",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          schoolName: "SMK Uji",
          contactName: "Tester",
          email: "uji@smk.sch.id",
          phone: "081234567890",
          studentCount: "300 siswa",
          topic: "Demo",
        }),
      });
      await PUT(
        createAuthenticatedInquiryRequest("PUT", {
          id: "INQ-SMAN4BDG",
          status: "CLOSED",
        }),
      );
      const illegalReopenReq = createAuthenticatedInquiryRequest("PUT", {
        id: "INQ-SMAN4BDG",
        status: "NEW",
      });

      // Act
      const crossOriginRes = await POST(crossOriginPostReq);
      const illegalReopenRes = await PUT(illegalReopenReq);

      // Assert
      expect(crossOriginRes.status).toBe(403);
      expect(illegalReopenRes.status).toBe(400);
    });
  });
});
