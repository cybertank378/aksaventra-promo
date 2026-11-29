import { afterEach, describe, expect, it, vi } from "vitest";
import { getAppConfig } from "@/app/core/config/app-config";
import { readRuntimeEnv } from "@/app/core/env";
import { ApiError } from "@/app/core/errors/ApiError";
import { DomainError } from "@/app/core/errors/DomainError";
import { getHttpClient } from "@/app/core/http/http-client";
import { getBrowserStorageService } from "@/app/core/storage/browser-storage-service";
import { getErrorMessage } from "@/app/core/utils/errorUtils";
import { HttpResultHandler } from "@/app/core/utils/HttpResultHandler";

describe("Core Single Source HTTP, Error Utils, & Runtime Env (Triple A)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("Positive Scenarios", () => {
    it("should send GET with query params and automatically attach CSRF header on POST mutations", async () => {
      // Arrange
      const config = getAppConfig();
      const clientA = getHttpClient();
      const clientB = getHttpClient();
      const csrfValue = "a".repeat(64);
      vi.spyOn(getBrowserStorageService(), "getCookie").mockReturnValue(csrfValue);

      const fetchMock = vi.fn().mockImplementation(
        async () =>
          new Response(JSON.stringify({ ok: true }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
      );
      vi.stubGlobal("fetch", fetchMock);

      // Act
      const getResult = await clientA.get<{ ok: boolean }>("/api/catalog", {
        query: { category: "MAINTENANCE", search: "ANBK" },
      });
      await clientB.post<{ ok: boolean }>("/api/catalog", { kind: "service" });

      // Assert
      expect(clientA).toBe(clientB);
      expect(getResult.ok).toBe(true);
      expect(fetchMock).toHaveBeenNthCalledWith(
        1,
        "/api/catalog?category=MAINTENANCE&search=ANBK",
        expect.objectContaining({
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        }),
      );
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        "/api/catalog",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Content-Type": "application/json",
            [config.csrfHeaderName]: csrfValue,
          }),
        }),
      );
    });

    it("should map DomainError and standardized API responses cleanly via Single Source HttpResultHandler", () => {
      // Arrange
      const notFoundErr = DomainError.notFound("Service", "svc-1");
      const conflictErr = DomainError.conflict("ID sudah terdaftar.");
      const badReqErr = DomainError.badRequest("Harga tidak valid.");

      // Act
      const notFoundRes = HttpResultHandler.handleError(notFoundErr);
      const conflictRes = HttpResultHandler.handleError(conflictErr);
      const badReqRes = HttpResultHandler.handleError(badReqErr);

      // Assert
      expect(notFoundRes.status).toBe(404);
      expect(notFoundRes.headers.get("Cache-Control")).toBe("no-store");
      expect(conflictRes.status).toBe(409);
      expect(badReqRes.status).toBe(400);
    });

    it("should normalize environment values centrally through readRuntimeEnv", () => {
      // Arrange
      const rawEnv = {
        NODE_ENV: "production",
        DATABASE_URL: "postgresql://user:pass@localhost:5432/aksaventra",
        CBT_JWT_SECRET: "a".repeat(40),
        CMS_ADMIN_EMAIL: "Admin@Aksaventra.Sch.Id",
      };

      // Act
      const runtime = readRuntimeEnv(rawEnv);

      // Assert
      expect(runtime.nodeEnv).toBe("production");
      expect(runtime.databaseProvider).toBe("postgresql");
      expect(runtime.sessionSecret).toBe("a".repeat(40));
      expect(runtime.cmsAdminEmail).toBe("admin@aksaventra.sch.id");
    });
  });

  describe("Negative Scenarios", () => {
    it("should throw Single Source ApiError with extracted server error message on non-OK HTTP response", async () => {
      // Arrange
      const client = getHttpClient();
      const fetchMock = vi.fn().mockImplementation(
        async () =>
          new Response(
            JSON.stringify({
              success: false,
              error: { code: "UNAUTHORIZED", message: "Autentikasi admin CMS diperlukan." },
            }),
            {
              status: 401,
              headers: { "Content-Type": "application/json" },
            },
          ),
      );
      vi.stubGlobal("fetch", fetchMock);

      // Act
      const act = () => client.get("/api/catalog", { query: { scope: "admin" } });

      // Assert
      await expect(act()).rejects.toThrowError(ApiError);
      await expect(act()).rejects.toMatchObject({
        statusCode: 401,
        code: "UNAUTHORIZED",
        message: "Autentikasi admin CMS diperlukan.",
      });
      expect(getErrorMessage({ error: { message: "Nested error" } })).toBe("Nested error");
    });

    it("should mask unexpected internal error details as safe 500 response via HttpResultHandler", async () => {
      // Arrange
      const internalError = new Error("FATAL: password authentication failed for pg://10.0.0.5");

      // Act
      const response = HttpResultHandler.handleError(internalError);
      const body = (await response.json()) as {
        success: false;
        error: { code: string; message: string };
      };

      // Assert
      expect(response.status).toBe(500);
      expect(body.success).toBe(false);
      expect(body.error.code).toBe("INTERNAL_SERVER_ERROR");
      expect(body.error.message).not.toContain("10.0.0.5");
      expect(body.error.message).not.toContain("password");
    });
  });
});
