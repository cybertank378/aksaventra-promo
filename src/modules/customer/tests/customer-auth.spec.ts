import { describe, expect, it } from "vitest";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getCustomerSessionManager } from "@/core/auth/customer-session-manager";
import { CustomerService } from "@/modules/customer/application/services/CustomerService";
import { AuthenticateCustomerUseCase } from "@/modules/customer/application/usecases/AuthenticateCustomerUseCase";
import { GetCustomerByIdUseCase } from "@/modules/customer/application/usecases/GetCustomerByIdUseCase";
import { RegisterCustomerUseCase } from "@/modules/customer/application/usecases/RegisterCustomerUseCase";
import { CustomerQueryBuilder } from "@/modules/customer/domain/builders/CustomerQueryBuilder";
import { toCustomerAccountPublicDTO } from "@/modules/customer/domain/mappers/CustomerMapper";
import { CustomerAuthorizationPolicy } from "@/modules/customer/domain/policies/CustomerAuthorizationPolicy";
import { InMemoryCustomerRepository } from "@/modules/customer/infrastructure/repo/CustomerRepository";

describe("Customer Auth Module & Cross-Role Isolation (Triple A)", () => {
  describe("Positive Scenarios", () => {
    it("should register a customer with Argon2id hash, hide passwordHash in DTO, authenticate login, query via builder, and issue a valid CUSTOMER token", async () => {
      // Arrange
      const repository = new InMemoryCustomerRepository([]);
      const sessionManager = getCustomerSessionManager();
      const customerService = new CustomerService(
        new RegisterCustomerUseCase(repository, sessionManager),
        new AuthenticateCustomerUseCase(repository, sessionManager),
        new GetCustomerByIdUseCase(repository),
      );
      const policy = new CustomerAuthorizationPolicy();

      // Act
      const created = await customerService.register({
        schoolName: "<b>SMAN 7 Merdeka</b>",
        contactName: "Bapak Arifin",
        email: "Operator@SMAN7Merdeka.Sch.Id",
        phone: "+62 812-7700-1122",
        studentCount: "600 – 1.000 siswa",
        password: "SekolahAman#2026",
      });
      const authenticated = await customerService.authenticate({
        email: "operator@sman7merdeka.sch.id",
        password: "SekolahAman#2026",
      });
      const foundById = await customerService.getActiveById(created.id);
      const filtered = new CustomerQueryBuilder()
        .onlyActive(true)
        .withSearch("merdeka")
        .apply([created]);
      const publicDto = toCustomerAccountPublicDTO(authenticated);
      const token = sessionManager.createSignedToken(authenticated.id, authenticated.email);
      const verified = sessionManager.verifySignedToken(token ?? undefined);

      // Assert
      expect(created.id.startsWith("CUST-")).toBe(true);
      expect(created.schoolName).toBe("SMAN 7 Merdeka");
      expect(created.passwordHash.startsWith("$argon2id$")).toBe(true);
      expect("passwordHash" in publicDto).toBe(false);
      expect(authenticated.id).toBe(created.id);
      expect(foundById?.id).toBe(created.id);
      expect(filtered).toHaveLength(1);
      expect(policy.canAccessProfile("CUSTOMER", created.id, created.id)).toBe(true);
      expect(verified).toMatchObject({
        sub: created.id,
        email: "operator@sman7merdeka.sch.id",
        role: "CUSTOMER",
      });
    });
  });

  describe("Negative Scenarios", () => {
    it("should reject duplicate customer email registration (CONFLICT) and wrong password login (UNAUTHORIZED)", async () => {
      // Arrange
      const repository = new InMemoryCustomerRepository([]);
      const sessionManager = getCustomerSessionManager();
      const registerUseCase = new RegisterCustomerUseCase(repository, sessionManager);
      const authUseCase = new AuthenticateCustomerUseCase(repository, sessionManager);
      const validRegistration = {
        schoolName: "SMK Karya Utama",
        contactName: "Ibu Lestari",
        email: "admin@smkkaryautama.sch.id",
        phone: "081345678901",
        studentCount: "300 – 600 siswa",
        password: "KaryaUtama#2026",
      };
      await registerUseCase.execute(validRegistration);

      // Act
      const duplicateAttempt = registerUseCase.execute(validRegistration);
      const wrongPasswordAttempt = authUseCase.execute({
        email: "admin@smkkaryautama.sch.id",
        password: "SalahPassword!99",
      });

      // Assert
      await expect(duplicateAttempt).rejects.toMatchObject({ code: "CONFLICT" });
      await expect(wrongPasswordAttempt).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    });

    it("should enforce strict cryptographic separation between CUSTOMER and CMS_ADMIN tokens (Annex A.5.15)", () => {
      // Arrange
      const cmsManager = getCmsSessionManager();
      const customerManager = getCustomerSessionManager();
      const policy = new CustomerAuthorizationPolicy();
      const adminToken = cmsManager.createSignedToken("cms-admin") ?? "";
      const customerToken =
        customerManager.createSignedToken("CUST-12345678", "sekolah@example.sch.id") ?? "";

      // Act
      const adminAcceptedAsCustomer = customerManager.verifySignedToken(adminToken);
      const customerAcceptedAsAdmin = cmsManager.verifySignedToken(customerToken);
      const crossSchoolAllowed = policy.canAccessProfile("CUSTOMER", "CUST-A", "CUST-B");

      // Assert
      expect(adminAcceptedAsCustomer).toBeNull();
      expect(customerAcceptedAsAdmin).toBeNull();
      expect(crossSchoolAllowed).toBe(false);
    });
  });
});
