import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it } from "vitest";
import { POST as customerAuthPost } from "@/app/api/customer/auth/route";
import { GET, POST } from "@/app/api/customer/inquiries/route";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getCustomerSessionManager } from "@/core/auth/customer-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { resetServerCustomerRepository } from "@/modules/customer/infrastructure/repo/CustomerRepository";
import {
  getServerInquiryAuditLogger,
  resetServerInquiryRepository,
} from "@/modules/inquiry/infrastructure/repo/InquiryRepository";

function createCustomerAuthedRequest(
  method: "GET" | "POST",
  customerId: string,
  email: string,
  body?: unknown,
  overrideCsrf?: string,
): NextRequest {
  const config = getAppConfig();
  const manager = getCustomerSessionManager();
  const sessionToken = manager.createSignedToken(customerId, email) ?? "";
  const csrfToken = manager.generateCsrfToken();

  return new NextRequest("http://localhost:3000/api/customer/inquiries", {
    method,
    headers: {
      host: "localhost:3000",
      origin: "http://localhost:3000",
      "content-type": "application/json",
      [config.csrfHeaderName]: overrideCsrf ?? csrfToken,
      cookie: `${config.cookies.customerSession}=${sessionToken}; ${config.cookies.csrfToken}=${csrfToken}`,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe("Customer Portal Inquiries API & Anti-IDOR Isolation (Triple A)", () => {
  beforeEach(() => {
    resetServerCustomerRepository();
    resetServerInquiryRepository([]);
    getServerInquiryAuditLogger().clear();
  });

  describe("Positive Scenarios", () => {
    it("should allow registered customer to submit both DEMO and PARTNERSHIP requests and retrieve only their own records", async () => {
      // Arrange
      const registerReq = new NextRequest("http://localhost:3000/api/customer/auth", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          action: "register",
          schoolName: "SMAN 1 Cendekia",
          contactName: "Pak Ahmad",
          email: "ahmad@sman1cendekia.sch.id",
          phone: "+62 812-3333-4444",
          studentCount: "600 – 1.000 siswa",
          password: "PasswordSekolah#26",
        }),
      });
      const registerRes = await customerAuthPost(registerReq);
      const registerData = (await registerRes.json()) as {
        customer: { id: string; email: string };
      };

      // Act
      const demoRes = await POST(
        createCustomerAuthedRequest("POST", registerData.customer.id, registerData.customer.email, {
          requestType: "DEMO",
          schoolName: "SMAN 1 Cendekia",
          contactName: "Pak Ahmad",
          phone: "+62 812-3333-4444",
          studentCount: "600 – 1.000 siswa",
          topic: "Demo Sistem Ujian CBT Offline LAN",
          selectedPlanOrService: "Paket Sekolah Mandiri (Mini PC Local Hybrid)",
          preferredSchedule: "Minggu depan (Hari Kerja)",
          notes: "Uji coba untuk 4 lab komputer.",
        }),
      );
      const partnershipRes = await POST(
        createCustomerAuthedRequest("POST", registerData.customer.id, registerData.customer.email, {
          requestType: "PARTNERSHIP",
          schoolName: "SMAN 1 Cendekia",
          contactName: "Pak Ahmad",
          phone: "+62 812-3333-4444",
          studentCount: "600 – 1.000 siswa",
          topic: "Pengajuan Kerja Sama & RAB BOS 2026",
          selectedPlanOrService: "Paket Standar Cloud VPS + Pelatihan Guru",
          preferredSchedule: "Persiapan PTS / PAS Semester Berjalan",
          notes: "Butuh dokumen penawaran resmi dan faktur.",
        }),
      );
      const listRes = await GET(
        createCustomerAuthedRequest("GET", registerData.customer.id, registerData.customer.email),
      );
      const listBody = (await listRes.json()) as {
        inquiries: Array<{ id: string; requestType: string; customerId: string }>;
        summary: { total: number; demoCount: number; partnershipCount: number };
      };

      // Assert
      expect(registerRes.status).toBe(201);
      expect(demoRes.status).toBe(201);
      expect(partnershipRes.status).toBe(201);
      expect(listRes.status).toBe(200);
      expect(listRes.headers.get("cache-control")).toBe("no-store");
      expect(listBody.summary).toMatchObject({
        total: 2,
        demoCount: 1,
        partnershipCount: 1,
      });
      expect(listBody.inquiries.every((item) => item.customerId === registerData.customer.id)).toBe(
        true,
      );
    });
  });

  describe("Negative Scenarios", () => {
    it("should isolate data between different schools (anti-IDOR) so School B never sees School A requests", async () => {
      // Arrange
      await POST(
        createCustomerAuthedRequest("POST", "CUST-SCHOOLA01", "a@schoola.sch.id", {
          requestType: "PARTNERSHIP",
          schoolName: "SMAN A Rahasia",
          contactName: "Ibu A",
          phone: "+62 812-1111-2222",
          studentCount: "300 – 600 siswa",
          topic: "Proposal Rahasia SMAN A",
          selectedPlanOrService: "Paket Standar",
          preferredSchedule: "Bulan ini",
        }),
      );

      // Act
      const schoolBListRes = await GET(
        createCustomerAuthedRequest("GET", "CUST-SCHOOLB02", "b@schoolb.sch.id"),
      );
      const schoolBBody = (await schoolBListRes.json()) as {
        inquiries: Array<{ schoolName: string }>;
        summary: { total: number };
      };

      // Assert
      expect(schoolBListRes.status).toBe(200);
      expect(schoolBBody.summary.total).toBe(0);
      expect(schoolBBody.inquiries).toHaveLength(0);
    });

    it("should reject unauthenticated requests (401), CMS_ADMIN cookies (401), and forged CSRF tokens (403)", async () => {
      // Arrange
      const config = getAppConfig();
      const adminToken = getCmsSessionManager().createSignedToken("cms-admin") ?? "";
      const unauthGet = new NextRequest("http://localhost:3000/api/customer/inquiries", {
        method: "GET",
      });
      const adminCookieGet = new NextRequest("http://localhost:3000/api/customer/inquiries", {
        method: "GET",
        headers: {
          cookie: `${config.cookies.cmsSession}=${adminToken}`,
        },
      });
      const forgedCsrfPost = createCustomerAuthedRequest(
        "POST",
        "CUST-SCHOOLA01",
        "a@schoola.sch.id",
        {
          requestType: "DEMO",
          schoolName: "SMAN A",
          contactName: "Ibu A",
          phone: "+62 812-1111-2222",
          studentCount: "300 – 600 siswa",
          topic: "Demo",
          selectedPlanOrService: "Paket Standar",
          preferredSchedule: "Minggu depan",
        },
        "invalid-csrf-token",
      );

      // Act
      const unauthRes = await GET(unauthGet);
      const adminCookieRes = await GET(adminCookieGet);
      const forgedCsrfRes = await POST(forgedCsrfPost);

      // Assert
      expect(unauthRes.status).toBe(401);
      expect(adminCookieRes.status).toBe(401);
      expect(forgedCsrfRes.status).toBe(403);
    });
  });
});
