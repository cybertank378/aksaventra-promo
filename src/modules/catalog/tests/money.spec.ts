import { describe, expect, it } from "vitest";
import { CatalogDomainError } from "@/modules/catalog/domain/entities/CatalogEntity";
import { createMoney, Money } from "@/modules/catalog/domain/value-objects/Money";

describe("Money Value Object (Triple A)", () => {
  describe("Positive Scenarios", () => {
    it("should create a valid IDR Money value object and format nominal with thousands separator", () => {
      // Arrange
      const amount = 1_500_000;
      const currency = "IDR";

      // Act
      const money = Money.create(amount, currency);

      // Assert
      expect(money.amount).toBe(1_500_000);
      expect(money.currency).toBe("IDR");
      expect(money.isFree()).toBe(false);
      expect(money.format()).toBe("Rp 1.500.000");
      expect(money.formatNominal()).toBe("Rp 1.500.000");
      expect(money.toDTO()).toEqual({ amount: 1_500_000, currency: "IDR" });
    });

    it("should allow zero amount for Gratis/Trial tiers and format accordingly", () => {
      // Arrange
      const zeroAmount = 0;

      // Act
      const freeMoney = createMoney(zeroAmount);

      // Assert
      expect(freeMoney.amount).toBe(0);
      expect(freeMoney.isFree()).toBe(true);
      expect(freeMoney.format()).toBe("Gratis / Trial");
      expect(freeMoney.formatNominal()).toBe("Rp 0");
    });

    it("should consider two Money instances with identical amount and currency as equal", () => {
      // Arrange
      const first = createMoney(2_750_000, "IDR");
      const second = createMoney(2_750_000, "IDR");

      // Act
      const isEqual = first.equals(second);

      // Assert
      expect(isEqual).toBe(true);
    });
  });

  describe("Negative Scenarios", () => {
    it("should reject negative price amounts with INVALID_MONEY error", () => {
      // Arrange
      const negativeAmount = -50_000;

      // Act
      const act = () => Money.create(negativeAmount, "IDR");

      // Assert
      expect(act).toThrowError(CatalogDomainError);
      try {
        act();
      } catch (error) {
        expect(error).toBeInstanceOf(CatalogDomainError);
        expect((error as CatalogDomainError).code).toBe("INVALID_MONEY");
      }
    });

    it("should reject unsupported or malformed currency formats with INVALID_CURRENCY error", () => {
      // Arrange
      const amount = 1_000_000;
      const invalidCurrency = "USD";

      // Act
      const act = () => Money.create(amount, invalidCurrency);

      // Assert
      expect(act).toThrowError(CatalogDomainError);
      try {
        act();
      } catch (error) {
        expect(error).toBeInstanceOf(CatalogDomainError);
        expect((error as CatalogDomainError).code).toBe("INVALID_CURRENCY");
      }
    });

    it("should reject NaN, Infinity, or non-integer decimal amounts", () => {
      // Arrange
      const invalidAmounts = [Number.NaN, Number.POSITIVE_INFINITY, 150_000.75];

      // Act
      const results = invalidAmounts.map((value) => () => Money.create(value, "IDR"));

      // Assert
      for (const execute of results) {
        expect(execute).toThrowError(CatalogDomainError);
      }
    });
  });
});
