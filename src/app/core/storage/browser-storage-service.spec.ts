import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getBrowserStorageService } from "@/app/core/storage/browser-storage-service";

interface SamplePayload {
  readonly id: string;
  readonly count: number;
}

function isSamplePayload(value: unknown): value is SamplePayload {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return typeof candidate.id === "string" && typeof candidate.count === "number";
}

describe("Core Storage Singleton: BrowserStorageService (Triple A)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Positive Scenarios", () => {
    it("should return identical singleton instance and persist/read validated JSON values", () => {
      // Arrange
      const storageA = getBrowserStorageService();
      const storageB = getBrowserStorageService();
      const key = "aksaventra.test.item";
      const payload: SamplePayload = { id: "item-1", count: 3 };

      // Act
      const saved = storageA.setJson(key, payload);
      const loaded = storageB.getJson(key, isSamplePayload);

      // Assert
      expect(storageA).toBe(storageB);
      expect(saved).toBe(true);
      expect(loaded).toEqual(payload);
    });

    it("should remove stored keys and read browser cookies cleanly", () => {
      // Arrange
      const storage = getBrowserStorageService();
      storage.setItem("aksaventra.temp", "value-1");
      vi.spyOn(document, "cookie", "get").mockReturnValue(
        "other=1; aksaventra_test_cookie=hello%20world",
      );

      // Act
      storage.removeItem("aksaventra.temp");
      const afterRemove = storage.getItem("aksaventra.temp");
      const cookieValue = storage.getCookie("aksaventra_test_cookie");

      // Assert
      expect(afterRemove).toBeNull();
      expect(cookieValue).toBe("hello world");
    });
  });

  describe("Negative Scenarios", () => {
    it("should return null gracefully when stored JSON is corrupted or fails type guard", () => {
      // Arrange
      const storage = getBrowserStorageService();
      window.localStorage.setItem("aksaventra.corrupt", "{bad-json");
      window.localStorage.setItem("aksaventra.wrongshape", JSON.stringify({ id: 123 }));

      // Act
      const corruptResult = storage.getJson("aksaventra.corrupt", isSamplePayload);
      const wrongShapeResult = storage.getJson("aksaventra.wrongshape", isSamplePayload);

      // Assert
      expect(corruptResult).toBeNull();
      expect(wrongShapeResult).toBeNull();
    });
  });
});
