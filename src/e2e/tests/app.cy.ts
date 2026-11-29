describe("Aksaventra Promo & CMS End-to-End Flow (ISSUE-08)", () => {
  const e2eServiceName = "Jasa Pendampingan Asesmen Nasional";
  const e2eServicePrice = "1200000";
  const e2eServiceFormattedPrice = "Rp 1.200.000";
  const e2eSchoolName = "SMAN 9 Harapan Nusantara";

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

  it("verifies security headers and rejects unauthenticated access to protected CMS APIs (ISO 27001 A.5.15 / A.8.28)", () => {
    cy.request("/").then((response) => {
      expect(response.status).to.eq(200);
      expect(response.headers).to.have.property("content-security-policy");
      expect(response.headers["x-frame-options"]).to.eq("DENY");
      expect(response.headers["x-content-type-options"]).to.eq("nosniff");
      expect(response.headers["referrer-policy"]).to.eq("strict-origin-when-cross-origin");
      expect(response.headers).to.not.have.property("x-powered-by");
    });

    cy.request({
      url: "/api/catalog?scope=admin",
      failOnStatusCode: false,
    })
      .its("status")
      .should("eq", 401);

    cy.request({
      url: "/api/inquiry",
      failOnStatusCode: false,
    })
      .its("status")
      .should("eq", 401);

    cy.request({
      method: "POST",
      url: "/api/catalog",
      body: {
        kind: "service",
        name: "Unauthorized Probe Service",
        category: "MAINTENANCE",
        shortDescription: "Mencoba mutasi tanpa sesi CMS yang valid.",
        estimatedDuration: "1 Hari",
        priceAmount: 500000,
        currency: "IDR",
        status: "PUBLISHED",
      },
      failOnStatusCode: false,
    })
      .its("status")
      .should("be.oneOf", [401, 403]);
  });

  it("allows visitors to explore Aksaventra apps, filter school services, inspect pricing, and submit a school inquiry", () => {
    cy.intercept("POST", "/api/inquiry").as("submitInquiry");

    cy.visit("/");

    // 1. Verify product overview pillars
    cy.get('[data-testid="product-overview-section"]').should("be.visible");
    cy.get('[data-testid="product-overview-card"]').should("have.length.at.least", 3);
    cy.contains("CBT Proctoring").should("be.visible");
    cy.contains("Portable Exam Engine").should("be.visible");
    cy.contains("LMS").should("be.visible");

    // 2. Filter school services by category and search keyword
    cy.get('[data-testid="school-services-section"]').scrollIntoView();
    cy.get('[data-testid="service-card"]').should("have.length.at.least", 1);

    cy.get('[data-testid="category-filter-INSTALASI_SERVER"]').click();
    cy.get('[data-testid="service-card"]').each(($card) => {
      cy.wrap($card).should("contain.text", "Instalasi Server");
    });

    cy.get('[data-testid="category-filter-ALL"]').click();
    cy.get('[data-testid="service-search-input"]').clear().type("Server");
    cy.get('[data-testid="service-card"]').should("have.length.at.least", 1);
    cy.get('[data-testid="service-search-input"]').clear();

    // 3. Inspect pricing tiers and trigger inquiry modal
    cy.get('[data-testid="pricing-comparison-section"]').scrollIntoView();
    cy.get('[data-testid="pricing-card"]').should("have.length.at.least", 3);
    cy.contains("Paling Populer").should("be.visible");

    cy.get('[data-testid="pricing-card"]').first().find("button").click();
    cy.get('[data-testid="school-inquiry-modal"]').should("be.visible");

    // 4. Fill and submit inquiry form with Zod validation
    cy.get('[data-testid="inquiry-school-input"]').type(e2eSchoolName);
    cy.get('[data-testid="inquiry-contact-input"]').type("Ibu Dewi Kartika (Wakasek Kurikulum)");
    cy.get('[data-testid="inquiry-email-input"]').type("kurikulum@sman9nusantara.sch.id");
    cy.get('[data-testid="inquiry-phone-input"]').type("+62 812-9000-4567");
    cy.get('[data-testid="inquiry-students-select"]').select("600 – 1.000 siswa");
    cy.get('[data-testid="inquiry-notes-input"]').type(
      "Persiapan asesmen serentak berbasis CBT dan pendampingan operator lab.",
    );
    cy.get('[data-testid="inquiry-submit-btn"]').click();

    cy.wait("@submitInquiry").its("response.statusCode").should("eq", 201);
    cy.get('[data-testid="inquiry-success-alert"]')
      .should("be.visible")
      .and("contain.text", "INQ-");
  });

  it("blocks invalid CMS credentials and allows admin CRUD lifecycle (PUBLISHED -> visible on /, DRAFT -> hidden on /, audit & inquiry inbox)", () => {
    withCmsCredentials(({ email, password }) => {
      // 1. Negative login check on /cms
      cy.intercept("POST", "/api/auth/session").as("failedLogin");
      cy.visit("/cms");
      cy.get('[data-testid="cms-login-email"]').type(email);
      cy.get('[data-testid="cms-login-password"]').type("WrongPassword!999", { log: false });
      cy.get('[data-testid="cms-login-submit"]').click();
      cy.wait("@failedLogin").its("response.statusCode").should("eq", 401);
      cy.get('[data-testid="cms-login-error"]').should("be.visible");

      // 2. Valid login to /cms
      loginToCms(email, password);

      // 3. Switch to Tab 2 (Jasa Sekolah) and add new PUBLISHED service
      cy.intercept("POST", "/api/catalog").as("createService");
      cy.intercept("GET", "/api/catalog?scope=admin").as("reloadAfterCreate");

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

      cy.wait("@createService").its("response.statusCode").should("eq", 201);
      cy.wait("@reloadAfterCreate").its("response.statusCode").should("eq", 200);
      cy.get('[data-testid="cms-feedback-alert"]').should("be.visible");
      cy.contains("tr", e2eServiceName)
        .should("be.visible")
        .and("contain.text", e2eServiceFormattedPrice)
        .and("contain.text", "PUBLISHED");

      // 4. Visitor verifies the newly published service automatically appears on /
      cy.visit("/");
      cy.get('[data-testid="school-services-section"]').scrollIntoView();
      cy.contains('[data-testid="service-card"]', e2eServiceName)
        .should("be.visible")
        .and("contain.text", e2eServiceFormattedPrice);

      // 5. Admin toggles the service status from PUBLISHED to DRAFT on /cms
      cy.intercept("PUT", "/api/catalog").as("toggleServiceStatus");
      cy.intercept("GET", "/api/catalog?scope=admin").as("reloadAfterToggle");

      cy.visit("/cms");
      cy.get('[data-testid="cms-workspace"]').should("be.visible");
      cy.get('[data-testid="cms-tab-services"]').click();

      cy.contains("tr", e2eServiceName).within(() => {
        cy.get('button[role="switch"]').click();
      });

      cy.wait("@toggleServiceStatus").its("response.statusCode").should("eq", 200);
      cy.wait("@reloadAfterToggle").its("response.statusCode").should("eq", 200);
      cy.contains("tr", e2eServiceName).should("contain.text", "DRAFT");

      // 6. Visitor verifies the DRAFT service disappears from public landing page /
      cy.visit("/");
      cy.get('[data-testid="school-services-section"]').scrollIntoView();
      cy.contains('[data-testid="service-card"]', e2eServiceName).should("not.exist");

      // 7. Admin verifies Tab 4 (Inbox Inquiry & Audit Log) and updates inquiry status
      cy.intercept("PUT", "/api/inquiry").as("updateInquiryStatus");
      cy.visit("/cms");
      cy.get('[data-testid="cms-workspace"]').should("be.visible");
      cy.get('[data-testid="cms-tab-inquiries"]').click();
      cy.get('[data-testid="cms-inquiries-panel"]').should("be.visible");

      cy.contains("tr", e2eSchoolName).within(() => {
        cy.get("select").select("DEMO_SCHEDULED");
      });
      cy.wait("@updateInquiryStatus").its("response.statusCode").should("eq", 200);
      cy.contains("tr", e2eSchoolName).should("contain.text", "Jadwal Demo");

      cy.get('[data-testid="cms-audit-log-table"]')
        .should("be.visible")
        .and("contain.text", "CREATE")
        .and("contain.text", "UPDATE");

      // 8. Cleanup E2E test service via Delete Confirmation Dialog for idempotent reruns
      cy.intercept("DELETE", "/api/catalog").as("deleteService");
      cy.get('[data-testid="cms-tab-services"]').click();
      cy.contains("tr", e2eServiceName).contains("button", "Hapus").click();
      cy.get('[data-testid="cms-confirm-delete-dialog"]').should("be.visible");
      cy.get('[data-testid="cms-confirm-delete-btn"]').click();
      cy.wait("@deleteService").its("response.statusCode").should("eq", 200);
      cy.contains("tr", e2eServiceName).should("not.exist");
    });
  });
});
