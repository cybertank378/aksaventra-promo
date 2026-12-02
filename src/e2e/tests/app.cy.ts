describe("Aksaventra Promo & CMS End-to-End Flow (ISSUE-08, Triple A)", () => {
  const runId = Date.now().toString(36).slice(-4).toUpperCase();
  const e2eServiceName = `Jasa Pendampingan Asesmen Nasional ${runId}`;
  const e2eServicePrice = "1200000";
  const e2eServiceFormattedPrice = "Rp 1.200.000";
  const e2eSchoolName = `SMAN 9 Harapan Nusantara ${runId}`;

  function withCmsCredentials(
    callback: (credentials: { readonly email: string; readonly password: string }) => void,
  ) {
    cy.env(["CMS_ADMIN_EMAIL", "CMS_ADMIN_PASSWORD"]).then((envVars) => {
      const rawEmail = envVars.CMS_ADMIN_EMAIL;
      const rawPassword = envVars.CMS_ADMIN_PASSWORD;
      const email =
        typeof rawEmail === "string" && rawEmail.trim().length > 0
          ? rawEmail.trim()
          : "admin@aksaventra.sch.id";
      const password =
        typeof rawPassword === "string" && rawPassword.length > 0 ? rawPassword : "Aksaventra#2026";
      callback({ email, password });
    });
  }

  function loginToCms(email: string, password: string) {
    cy.intercept("POST", "/api/auth/session").as("cmsLogin");
    cy.intercept("GET", "/api/catalog?scope=admin").as("adminCatalog");
    cy.intercept("GET", "/api/inquiry").as("adminInquiries");

    cy.visit("/cms");
    cy.get('[data-testid="cms-login-view"]').should("be.visible");
    cy.get('[data-testid="cms-login-email"]').clear().type(email);
    cy.get('[data-testid="cms-login-password"]').clear().type(password, { log: false });
    cy.get('[data-testid="cms-login-submit"]').click();

    cy.wait("@cmsLogin").its("response.statusCode").should("eq", 200);
    cy.wait("@adminCatalog").its("response.statusCode").should("eq", 200);
    cy.wait("@adminInquiries").its("response.statusCode").should("eq", 200);
    cy.get('[data-testid="cms-workspace"]').should("be.visible");
  }

  describe("Negative Security & Access Control Scenarios (ISO 27001 A.5.15 / A.8.28)", () => {
    it("should enforce HTTP security headers and reject unauthenticated requests to protected CMS & inquiry APIs", () => {
      // Arrange
      const unauthorizedPayload = {
        kind: "service",
        name: "Unauthorized Probe Service",
        category: "MAINTENANCE",
        shortDescription: "Mencoba mutasi tanpa sesi CMS yang valid.",
        estimatedDuration: "1 Hari",
        priceAmount: 500000,
        currency: "IDR",
        status: "PUBLISHED",
      };

      // Act
      cy.request("/").as("publicResponse");
      cy.request({
        url: "/api/catalog?scope=admin",
        failOnStatusCode: false,
      }).as("adminCatalogResponse");
      cy.request({
        url: "/api/inquiry",
        failOnStatusCode: false,
      }).as("adminInquiryResponse");
      cy.request({
        method: "POST",
        url: "/api/catalog",
        body: unauthorizedPayload,
        failOnStatusCode: false,
      }).as("unauthorizedMutationResponse");

      // Assert
      cy.get<Cypress.Response<string>>("@publicResponse").then((response) => {
        expect(response.status).to.eq(200);
        expect(response.headers).to.have.property("content-security-policy");
        expect(response.headers["x-frame-options"]).to.eq("DENY");
        expect(response.headers["x-content-type-options"]).to.eq("nosniff");
        expect(response.headers["referrer-policy"]).to.eq("strict-origin-when-cross-origin");
        expect(response.headers).to.not.have.property("x-powered-by");
      });
      cy.get<Cypress.Response<unknown>>("@adminCatalogResponse").its("status").should("eq", 401);
      cy.get<Cypress.Response<unknown>>("@adminInquiryResponse").its("status").should("eq", 401);
      cy.get<Cypress.Response<unknown>>("@unauthorizedMutationResponse")
        .its("status")
        .should("be.oneOf", [401, 403]);
    });

    it("should reject invalid CMS login credentials and keep workspace locked", () => {
      withCmsCredentials(({ email }) => {
        // Arrange
        cy.intercept("POST", "/api/auth/session").as("failedLogin");
        cy.visit("/cms");

        // Act
        cy.get('[data-testid="cms-login-email"]').type(email);
        cy.get('[data-testid="cms-login-password"]').type("WrongPassword!999", { log: false });
        cy.get('[data-testid="cms-login-submit"]').click();

        // Assert
        cy.wait("@failedLogin").its("response.statusCode").should("eq", 401);
        cy.get('[data-testid="cms-login-error"]').should("be.visible");
        cy.get('[data-testid="cms-workspace"]').should("not.exist");
      });
    });
  });

  describe("Positive Visitor & Admin CMS Integration Scenarios", () => {
    it("should allow visitors to explore Aksaventra apps, filter school services, inspect pricing, use mobile nav, and submit a school inquiry", () => {
      // Arrange
      cy.intercept("POST", "/api/inquiry").as("submitInquiry");
      cy.visit("/");
      cy.get('[data-testid="promotion-landing"][data-hydrated="true"]').should("exist");

      // Act — Explore products, filter services, inspect pricing, submit inquiry, and test mobile menu
      cy.get('[data-testid="product-overview-section"]').should("be.visible");
      cy.get('[data-testid="school-services-section"]').scrollIntoView();
      cy.get('[data-testid="category-filter-INSTALASI_SERVER"]')
        .click()
        .should("have.attr", "aria-pressed", "true");
      cy.get('[data-testid="service-card"]').each(($card) => {
        cy.wrap($card).should("contain.text", "Instalasi Server");
      });
      cy.get('[data-testid="category-filter-ALL"]')
        .click()
        .should("have.attr", "aria-pressed", "true");
      cy.get('[data-testid="service-search-input"]').clear().type("Server");
      cy.get('[data-testid="service-card"]').should("have.length.at.least", 1);
      cy.get('[data-testid="service-search-input"]').clear();

      cy.get('[data-testid="pricing-comparison-section"]').scrollIntoView();
      cy.get('[data-testid="pricing-card"]').first().find("button").click();
      cy.get('[data-testid="school-inquiry-modal"]').should("be.visible");
      cy.get('[data-testid="inquiry-school-input"]').type(e2eSchoolName);
      cy.get('[data-testid="inquiry-contact-input"]').type("Ibu Dewi Kartika (Wakasek Kurikulum)");
      cy.get('[data-testid="inquiry-email-input"]').type("kurikulum@sman9nusantara.sch.id");
      cy.get('[data-testid="inquiry-phone-input"]').type("+62 812-9000-4567");
      cy.get('[data-testid="inquiry-students-select"]').select("600 – 1.000 siswa");
      cy.get('[data-testid="inquiry-notes-input"]').type(
        "Persiapan asesmen serentak berbasis CBT dan pendampingan operator lab.",
      );
      cy.get('[data-testid="inquiry-submit-btn"]').click();

      // Assert — Verify inquiry receipt, product pillars, pricing tiers, and zero mobile horizontal overflow
      cy.wait("@submitInquiry").its("response.statusCode").should("eq", 201);
      cy.get('[data-testid="inquiry-success-alert"]')
        .should("be.visible")
        .and("contain.text", "INQ-");
      cy.contains("button", "Selesai").click();

      cy.get('[data-testid="product-overview-card"]').should("have.length.at.least", 3);
      cy.contains("CBT Proctoring").should("be.visible");
      cy.contains("Portable Exam Engine").should("be.visible");
      cy.contains("LMS").should("be.visible");
      cy.get('[data-testid="pricing-card"]').should("have.length.at.least", 3);
      cy.contains("Paling Populer").should("be.visible");

      cy.viewport(390, 844);
      cy.get('[data-testid="mobile-nav-toggle"]').should("be.visible").click();
      cy.get("#mobile-promotion-nav").should("be.visible").and("contain.text", "Portal Admin CMS");
      cy.get('[data-testid="mobile-nav-toggle"]').click();
      cy.window().then((win) => {
        expect(win.document.documentElement.scrollWidth).to.be.at.most(win.innerWidth);
      });
    });

    it("should publish a new school service in /cms so it appears on /, hide it on / when toggled to DRAFT, and verify inbox & audit trail", () => {
      withCmsCredentials(({ email, password }) => {
        // Arrange — Ensure an independent inquiry exists and authenticate admin
        const baseUrl = Cypress.config("baseUrl") ?? "http://localhost:3000";
        cy.request({
          method: "POST",
          url: "/api/inquiry",
          headers: { origin: baseUrl },
          body: {
            schoolName: e2eSchoolName,
            contactName: "Ibu Dewi Kartika",
            email: "kurikulum@sman9nusantara.sch.id",
            phone: "+62 812-9000-4567",
            studentCount: "600 – 1.000 siswa",
            topic: "Demo CBT Sekolah E2E",
          },
        })
          .its("status")
          .should("eq", 201);

        loginToCms(email, password);
        cy.intercept("POST", "/api/catalog").as("createService");
        cy.intercept("GET", "/api/catalog?scope=admin").as("reloadAfterCreate");

        // Act — Create new PUBLISHED service
        cy.get('[data-testid="cms-tab-services"]').click();
        cy.get('[data-testid="cms-services-panel"]').should("be.visible");
        cy.get('[data-testid="cms-add-service-btn"]').click();
        cy.get('[data-testid="cms-service-dialog"]').should("be.visible");
        cy.get('[data-testid="cms-service-name"]').type(e2eServiceName);
        cy.get('[data-testid="cms-service-category"]').select("MAINTENANCE");
        cy.get('[data-testid="cms-service-duration"]').type("2 Hari Kerja");
        cy.get('[data-testid="cms-service-price"]').type(e2eServicePrice);
        cy.get('[data-testid="cms-service-status"]').select("PUBLISHED");
        cy.get('[data-testid="cms-service-description"]').type(
          "Pendampingan teknis end-to-end kesiapan server, proktor, dan simulasi Asesmen Nasional di sekolah.",
        );
        cy.get('[data-testid="cms-service-submit"]').click();

        // Assert — Created in CMS and automatically visible on public landing page /
        cy.wait("@createService").its("response.statusCode").should("eq", 201);
        cy.wait("@reloadAfterCreate").its("response.statusCode").should("eq", 200);
        cy.get('[data-testid="cms-feedback-alert"]').should("be.visible");
        cy.contains("tr", e2eServiceName)
          .should("be.visible")
          .and("contain.text", e2eServiceFormattedPrice)
          .and("contain.text", "PUBLISHED");

        cy.visit("/");
        cy.get('[data-testid="school-services-section"]').scrollIntoView();
        cy.contains('[data-testid="service-card"]', e2eServiceName)
          .should("be.visible")
          .and("contain.text", e2eServiceFormattedPrice);

        // Act — Toggle service status from PUBLISHED to DRAFT in /cms
        cy.intercept("PUT", "/api/catalog").as("toggleServiceStatus");
        cy.intercept("GET", "/api/catalog?scope=admin").as("reloadAfterToggle");
        cy.visit("/cms");
        cy.get('[data-testid="cms-workspace"]').should("be.visible");
        cy.get('[data-testid="cms-tab-services"]').click();
        cy.contains("tr", e2eServiceName).within(() => {
          cy.get('button[role="switch"]').click();
        });

        // Assert — Status becomes DRAFT and item disappears from public landing page /
        cy.wait("@toggleServiceStatus").its("response.statusCode").should("eq", 200);
        cy.wait("@reloadAfterToggle").its("response.statusCode").should("eq", 200);
        cy.contains("tr", e2eServiceName).should("contain.text", "DRAFT");

        cy.visit("/");
        cy.get('[data-testid="school-services-section"]').scrollIntoView();
        cy.contains('[data-testid="service-card"]', e2eServiceName).should("not.exist");

        // Act — Update Inquiry Inbox status & verify Audit Trail table
        cy.intercept("PUT", "/api/inquiry").as("updateInquiryStatus");
        cy.visit("/cms");
        cy.get('[data-testid="cms-workspace"]').should("be.visible");
        cy.get('[data-testid="cms-tab-inquiries"]').click();
        cy.get('[data-testid="cms-inquiries-panel"]').should("be.visible");
        cy.contains("tr", e2eSchoolName).within(() => {
          cy.get("select").select("DEMO_SCHEDULED");
        });

        // Assert — Inquiry status persisted and CMS Audit Trail displays CREATE & UPDATE
        cy.wait("@updateInquiryStatus").its("response.statusCode").should("eq", 200);
        cy.contains("tr", e2eSchoolName).should("contain.text", "Jadwal Demo");
        cy.get('[data-testid="cms-audit-log-table"]')
          .should("be.visible")
          .and("contain.text", "CREATE")
          .and("contain.text", "UPDATE");

        // Act — Clean up E2E service via Delete Confirmation Dialog
        cy.intercept("DELETE", "/api/catalog").as("deleteService");
        cy.get('[data-testid="cms-tab-services"]').click();
        cy.contains("tr", e2eServiceName).contains("button", "Hapus").click();
        cy.get('[data-testid="cms-confirm-delete-dialog"]').should("be.visible");
        cy.get('[data-testid="cms-confirm-delete-btn"]').click();

        // Assert — E2E service deleted cleanly
        cy.wait("@deleteService").its("response.statusCode").should("eq", 200);
        cy.contains("tr", e2eServiceName).should("not.exist");
      });
    });
  });
});
