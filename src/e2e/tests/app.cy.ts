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

  function loginToAdmin(email: string, password: string) {
    cy.intercept("POST", "/api/auth/session").as("cmsLogin");
    cy.intercept("GET", "/api/catalog?scope=admin").as("adminCatalog");
    cy.intercept("GET", "/api/inquiry").as("adminInquiries");

    cy.visit("/admin");
    cy.location("pathname").should("eq", "/login");
    cy.get('[data-testid="cms-login-view"]').should("be.visible");
    cy.get('[data-testid="cms-login-email"]').clear().type(email);
    cy.get('[data-testid="cms-login-password"]').clear().type(password, { log: false });
    cy.get('[data-testid="cms-login-submit"]').click();

    cy.wait("@cmsLogin").its("response.statusCode").should("eq", 200);
    cy.location("pathname").should("eq", "/admin");
    cy.wait("@adminCatalog").its("response.statusCode").should("eq", 200);
    cy.wait("@adminInquiries").its("response.statusCode").should("eq", 200);
    cy.get('[data-testid="cms-workspace"]').should("be.visible");
    cy.get('[data-testid="admin-sidebar"]').should("be.visible");
    cy.get('[data-testid="admin-topbar"]').should("be.visible");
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
        expect(response.headers["content-security-policy"]).to.not.include("wasm-unsafe-eval");
        expect(response.headers["content-security-policy"]).to.not.include("eddyter");
        expect(response.headers["content-security-policy"]).to.include("connect-src 'self'");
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

    it("should redirect unauthenticated /admin to /login and reject invalid admin credentials", () => {
      withCmsCredentials(({ email }) => {
        // Arrange
        cy.intercept("POST", "/api/auth/session").as("failedLogin");
        cy.visit("/admin");

        // Act
        cy.location("pathname").should("eq", "/login");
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
    it("should navigate independent public pages (/, /fitur, /layanan, /harga), toggle Dark/Light theme, use mobile nav, and submit a school inquiry", () => {
      // Arrange
      cy.intercept("POST", "/api/inquiry").as("submitInquiry");
      cy.visit("/");
      cy.get('[data-testid="promotion-landing"][data-hydrated="true"]').should("exist");

      // Act — Verify concise visual landing page, toggle theme, and navigate to /fitur via CTA
      cy.get('[data-testid="hero-section"]').should("be.visible");
      cy.get('[data-testid="home-feature-card"]').should("have.length.at.least", 3);
      cy.get("body").should("not.contain.text", "8 vCPU").and("not.contain.text", "PHP 8.3");

      cy.get('[data-testid="theme-toggle-btn"]').should("be.visible").click();
      cy.get("html").should("have.class", "dark");
      cy.get('[data-testid="theme-toggle-btn"]').click();
      cy.get("html").should("not.have.class", "dark");

      cy.get('[data-testid="cta-explore-features"]').click();
      cy.location("pathname").should("eq", "/fitur");
      cy.get('[data-testid="product-overview-section"]').should("be.visible");
      cy.get('[data-testid="product-overview-card"]').should("have.length.at.least", 3);
      cy.contains("CBT Proctoring").should("be.visible");
      cy.contains("Portable Exam Engine").should("be.visible");
      cy.contains("LMS").should("be.visible");

      // Act — Navigate to independent /layanan page and test segmented filters & search
      cy.get('[data-testid="nav-link-layanan"]').click();
      cy.location("pathname").should("eq", "/layanan");
      cy.get('[data-testid="school-services-section"]').should("be.visible");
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

      // Act — Navigate to independent /harga page and submit school inquiry via dedicated /konsultasi page (no modal)
      cy.get('[data-testid="nav-link-harga"]').click();
      cy.location("pathname").should("eq", "/harga");
      cy.get('[data-testid="pricing-comparison-section"]').should("be.visible");
      cy.get('[data-testid="pricing-card"]').should("have.length.at.least", 3);
      cy.contains("Paling Populer").should("be.visible");
      cy.get('[data-testid="pricing-card"]').first().find("button").click();
      cy.location("pathname").should("eq", "/konsultasi");
      cy.get('[data-testid="school-inquiry-modal"]').should("not.exist");
      cy.get('[data-testid="promotion-consultation-section"]').should("be.visible");
      cy.get('[data-testid="school-inquiry-form"]').should("be.visible");
      cy.get('[data-testid="inquiry-school-input"]').type(e2eSchoolName);
      cy.get('[data-testid="inquiry-contact-input"]').type("Ibu Dewi Kartika (Wakasek Kurikulum)");
      cy.get('[data-testid="inquiry-email-input"]').type("kurikulum@sman9nusantara.sch.id");
      cy.get('[data-testid="inquiry-phone-input"]').type("+62 812-9000-4567");
      cy.get('[data-testid="inquiry-students-select"]').select("600 – 1.000 siswa");
      cy.get('[data-testid="inquiry-schedule-input"]').type("Kamis, 10.00 WIB via Zoom");
      cy.get('[data-testid="inquiry-notes-input"]').type(
        "Persiapan asesmen serentak berbasis CBT dan pendampingan operator lab.",
      );
      cy.get('[data-testid="inquiry-submit-btn"]').click();

      // Assert — Verify inquiry receipt and mobile navigation with zero horizontal overflow
      cy.wait("@submitInquiry").its("response.statusCode").should("eq", 201);
      cy.get('[data-testid="inquiry-success-alert"]')
        .should("be.visible")
        .and("contain.text", "INQ-");

      cy.visit("/");
      cy.viewport(390, 844);
      cy.get('[data-testid="mobile-nav-toggle"]').should("be.visible").click();
      cy.get("#mobile-promotion-nav")
        .should("be.visible")
        .and("contain.text", "Fitur")
        .and("contain.text", "Layanan")
        .and("contain.text", "Harga")
        .and("not.contain.text", "Portal CMS")
        .and("not.contain.text", "Portal Admin");
      cy.get('[data-testid="mobile-nav-toggle"]').click();

      // Assert — Strictly zero horizontal scroll & symmetric left/right margins across all public routes & viewports
      const routesToCheck = [
        "/",
        "/fitur",
        "/layanan",
        "/harga",
        "/konsultasi",
        "/login",
        "/portal/login",
      ] as const;
      const viewportsToCheck: readonly [number, number][] = [
        [360, 800],
        [768, 1024],
        [1280, 800],
        [1920, 1080],
      ];
      for (const route of routesToCheck) {
        cy.visit(route);
        for (const [width, height] of viewportsToCheck) {
          cy.viewport(width, height);
          cy.window().then((win) => {
            win.scrollTo(200, 0);
            expect(win.scrollX, `${route} @ ${width}px scrollX`).to.eq(0);
            expect(
              win.document.documentElement.scrollWidth,
              `${route} @ ${width}px html scrollWidth`,
            ).to.be.at.most(win.innerWidth);
            expect(
              win.document.body.scrollWidth,
              `${route} @ ${width}px body scrollWidth`,
            ).to.be.at.most(win.innerWidth);
            const htmlStyle = win.getComputedStyle(win.document.documentElement);
            const bodyStyle = win.getComputedStyle(win.document.body);
            expect(htmlStyle.overflowX).to.eq("clip");
            expect(bodyStyle.overflowX).to.eq("clip");
            expect(htmlStyle.overscrollBehaviorX).to.eq("none");
            expect(bodyStyle.overscrollBehaviorX).to.eq("none");

            if (route !== "/login" && route !== "/portal/login") {
              const cw = win.document.documentElement.clientWidth;
              const headerContainer = win.document.querySelector("header > div");
              if (headerContainer) {
                const r = headerContainer.getBoundingClientRect();
                const rightGap = cw - r.right;
                expect(
                  Math.abs(r.left - rightGap),
                  `${route} @ ${width}px symmetric left (${r.left}) vs right (${rightGap})`,
                ).to.be.at.most(1);
              }
            }
          });
        }
      }
    });

    it("should publish a new school service via /admin sidebar so it appears on /, hide it on / when toggled to DRAFT, and verify inbox & audit trail", () => {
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

        loginToAdmin(email, password);

        // Assert — Zero horizontal scroll on /admin across all tabs at mobile and desktop widths
        const adminTabsToVerify = [
          "admin-nav-overview",
          "cms-tab-contents",
          "cms-tab-products",
          "cms-tab-services",
          "cms-tab-pricing",
          "cms-tab-inquiries",
        ] as const;
        for (const tabTestId of adminTabsToVerify) {
          cy.viewport(1280, 800);
          cy.get(`[data-testid="admin-sidebar"] [data-testid="${tabTestId}"]`).click();
          for (const width of [360, 1280] as const) {
            cy.viewport(width, 800);
            cy.window().then((win) => {
              win.scrollTo(200, 0);
              win.document.body.scrollLeft = 200;
              expect(win.scrollX, `/admin#${tabTestId} @ ${width}px scrollX`).to.eq(0);
              expect(
                win.document.body.scrollLeft,
                `/admin#${tabTestId} @ ${width}px body.scrollLeft`,
              ).to.eq(0);
              expect(
                win.document.documentElement.scrollWidth,
                `/admin#${tabTestId} @ ${width}px html.scrollWidth`,
              ).to.be.at.most(win.innerWidth);
              expect(
                win.document.body.scrollWidth,
                `/admin#${tabTestId} @ ${width}px body.scrollWidth`,
              ).to.be.at.most(win.document.body.clientWidth);
            });
          }
        }
        cy.viewport(1280, 800);

        cy.intercept("POST", "/api/catalog").as("createService");
        cy.intercept("GET", "/api/catalog?scope=admin").as("reloadAfterCreate");

        // Act — Navigate via Sidebar & create new PUBLISHED service
        cy.get('[data-testid="admin-sidebar"] [data-testid="cms-tab-services"]').click();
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

        // Assert — Created in Admin and automatically visible on public landing page /
        cy.wait("@createService").its("response.statusCode").should("eq", 201);
        cy.wait("@reloadAfterCreate").its("response.statusCode").should("eq", 200);
        cy.get('[data-testid="cms-feedback-alert"]').should("be.visible");
        cy.contains("tr", e2eServiceName)
          .should("be.visible")
          .and("contain.text", e2eServiceFormattedPrice)
          .and("contain.text", "PUBLISHED");

        cy.visit("/layanan");
        cy.get('[data-testid="school-services-section"]').should("be.visible");
        cy.contains('[data-testid="service-card"]', e2eServiceName)
          .should("be.visible")
          .and("contain.text", e2eServiceFormattedPrice);

        // Act — Toggle service status from PUBLISHED to DRAFT in /admin
        cy.intercept("PUT", "/api/catalog").as("toggleServiceStatus");
        cy.intercept("GET", "/api/catalog?scope=admin").as("reloadAfterToggle");
        cy.visit("/admin");
        cy.get('[data-testid="cms-workspace"]').should("be.visible");
        cy.get('[data-testid="admin-sidebar"] [data-testid="cms-tab-services"]').click();
        cy.contains("tr", e2eServiceName).within(() => {
          cy.get('button[role="switch"]').click();
        });

        // Assert — Status becomes DRAFT and item disappears from public /layanan page
        cy.wait("@toggleServiceStatus").its("response.statusCode").should("eq", 200);
        cy.wait("@reloadAfterToggle").its("response.statusCode").should("eq", 200);
        cy.contains("tr", e2eServiceName).should("contain.text", "DRAFT");

        cy.visit("/layanan");
        cy.get('[data-testid="school-services-section"]').should("be.visible");
        cy.contains('[data-testid="service-card"]', e2eServiceName).should("not.exist");

        // Act — Update Inquiry Inbox status & verify Audit Trail table via Sidebar
        cy.intercept("PUT", "/api/inquiry").as("updateInquiryStatus");
        cy.visit("/admin");
        cy.get('[data-testid="cms-workspace"]').should("be.visible");
        cy.get('[data-testid="admin-sidebar"] [data-testid="cms-tab-inquiries"]').click();
        cy.get('[data-testid="cms-inquiries-panel"]').should("be.visible");
        cy.get('[data-testid="cms-whatsapp-status-banner"]').should("be.visible");
        cy.contains("tr", e2eSchoolName).within(() => {
          cy.get('[data-testid^="cms-inquiry-wa-followup-"]')
            .should("have.attr", "href")
            .and("include", "https://wa.me/6281290004567");
          cy.get("select").select("DEMO_SCHEDULED");
        });

        // Assert — Inquiry status persisted and Audit Trail displays CREATE & UPDATE
        cy.wait("@updateInquiryStatus").its("response.statusCode").should("eq", 200);
        cy.contains("tr", e2eSchoolName).should("contain.text", "Jadwal Demo");
        cy.get('[data-testid="cms-audit-log-table"]')
          .should("be.visible")
          .and("contain.text", "CREATE")
          .and("contain.text", "UPDATE");

        // Act — Update dynamic SiteContentBlock via Rich Text Editor & verify live on /
        cy.intercept("PUT", "/api/catalog").as("updateSiteContent");
        const updatedHeroHeading = `Ujian Sekolah Dinamis ${runId}`;
        cy.get('[data-testid="admin-sidebar"] [data-testid="cms-tab-contents"]').click();
        cy.get('[data-testid="cms-contents-panel"]').should("be.visible");
        cy.get('[data-testid="cms-content-edit-home-hero"]').click();
        cy.get('[data-testid="cms-content-dialog"]').should("be.visible");
        cy.get('[data-testid="cms-content-heading"]').clear().type(updatedHeroHeading);
        cy.get('[data-testid="cms-content-body"]')
          .clear()
          .type("Konten beranda **100% dari database** melalui *Rich Text Editor* admin.");
        cy.get('[data-testid="cms-content-submit"]').click();

        // Assert — Updated DB rich text renders cleanly on public /
        cy.wait("@updateSiteContent").its("response.statusCode").should("eq", 200);
        cy.visit("/");
        cy.get('[data-testid="hero-heading"]').should("contain.text", updatedHeroHeading);
        cy.get('[data-testid="hero-body"] strong').should("contain.text", "100% dari database");

        // Act — Restore hero heading and clean up E2E service via Delete Confirmation Dialog
        cy.visit("/admin");
        cy.get('[data-testid="cms-workspace"]').should("be.visible");
        cy.get('[data-testid="admin-sidebar"] [data-testid="cms-tab-contents"]').click();
        cy.get('[data-testid="cms-content-edit-home-hero"]').click();
        cy.get('[data-testid="cms-content-heading"]')
          .clear()
          .type("Ujian Sekolah Serentak, Aman, dan Siap Offline");
        cy.get('[data-testid="cms-content-submit"]').click();
        cy.wait("@updateSiteContent").its("response.statusCode").should("eq", 200);

        cy.intercept("DELETE", "/api/catalog").as("deleteService");
        cy.get('[data-testid="admin-sidebar"] [data-testid="cms-tab-services"]').click();
        cy.contains("tr", e2eServiceName).contains("button", "Hapus").click();
        cy.get('[data-testid="cms-confirm-delete-dialog"]').should("be.visible");
        cy.get('[data-testid="cms-confirm-delete-btn"]').click();

        // Assert — E2E service deleted cleanly
        cy.wait("@deleteService").its("response.statusCode").should("eq", 200);
        cy.contains("tr", e2eServiceName).should("not.exist");
      });
    });

    it("should register a school customer at /portal/login, submit Demo & Partnership requests inside /portal, sync status with /admin, and maintain zero horizontal scroll", () => {
      withCmsCredentials(({ email: adminEmail, password: adminPassword }) => {
        // Arrange
        const customerEmail = `portal.${runId.toLowerCase()}@smanharapan.sch.id`;
        const customerSchool = `SMA Harapan Digital ${runId}`;
        const partnershipTopic = `Kerja Sama & RAB BOS ${runId}`;

        // Negative guard check: unauthenticated /api/customer/inquiries returns 401 & /portal redirects to /portal/login
        cy.request({
          url: "/api/customer/inquiries",
          failOnStatusCode: false,
        })
          .its("status")
          .should("eq", 401);

        cy.visit("/portal");
        cy.location("pathname").should("eq", "/portal/login");
        cy.get('[data-testid="portal-auth-view"]').should("be.visible");

        // Act — Register a brand-new school account
        cy.intercept("POST", "/api/customer/auth").as("customerRegister");
        cy.intercept("GET", "/api/customer/inquiries").as("loadCustomerInquiries");
        cy.get('[data-testid="portal-auth-tab-register"]').click();
        cy.get('[data-testid="portal-register-school"]').type(customerSchool);
        cy.get('[data-testid="portal-register-contact"]').type(
          "Drs. Budi Pratama (Kepala Sekolah)",
        );
        cy.get('[data-testid="portal-register-phone"]').type("+62 812-8800-7711");
        cy.get('[data-testid="portal-register-email"]').type(customerEmail);
        cy.get('[data-testid="portal-register-students"]').select("600 – 1.000 siswa");
        cy.get('[data-testid="portal-register-password"]').type("PortalSekolah#2026", {
          log: false,
        });
        cy.get('[data-testid="portal-register-confirm-password"]').type("PortalSekolah#2026", {
          log: false,
        });
        cy.get('[data-testid="portal-register-open-terms-btn"]').click();
        cy.get('[data-testid="auth-terms-modal"]').should("be.visible");
        cy.get('[data-testid="auth-terms-scroll-area"]').scrollTo("bottom");
        cy.get('[data-testid="auth-terms-agree-checkbox"]').check({ force: true });
        cy.get('[data-testid="auth-terms-confirm-btn"]').click();
        cy.get('[data-testid="portal-register-submit"]').click();

        // Assert — Redirected to /portal with dedicated sidebar & topbar
        cy.wait("@customerRegister").its("response.statusCode").should("eq", 201);
        cy.location("pathname").should("eq", "/portal");
        cy.wait("@loadCustomerInquiries").its("response.statusCode").should("eq", 200);
        cy.get('[data-testid="portal-workspace"]').should("be.visible");
        cy.get('[data-testid="portal-sidebar"]').should("be.visible");
        cy.get('[data-testid="portal-topbar"]').should("be.visible");

        // Act — Submit a Demo request inside /portal
        cy.intercept("POST", "/api/customer/inquiries").as("submitPortalRequest");
        cy.get('[data-testid="portal-sidebar"] [data-testid="portal-nav-demo"]').click();
        cy.get('[data-testid="portal-demo-panel"]').should("be.visible");
        cy.get('[data-testid="portal-request-notes"]').type(
          "Simulasi CBT serentak 400 siswa pada lab komputer sekolah.",
        );
        cy.get('[data-testid="portal-request-submit"]').click();
        cy.wait("@submitPortalRequest").its("response.statusCode").should("eq", 201);
        cy.get('[data-testid="portal-request-receipt"]').should("be.visible");

        // Act — Submit a Partnership & RAB request inside /portal
        cy.get('[data-testid="portal-sidebar"] [data-testid="portal-nav-partnership"]').click();
        cy.get('[data-testid="portal-partnership-panel"]').should("be.visible");
        cy.get('[data-testid="portal-request-topic"]').clear().type(partnershipTopic);
        cy.get('[data-testid="portal-request-notes"]').type(
          "Membutuhkan proposal tahunan dan draf RAB untuk pengajuan dana BOS.",
        );
        cy.get('[data-testid="portal-request-submit"]').click();
        cy.wait("@submitPortalRequest").its("response.statusCode").should("eq", 201);
        cy.get('[data-testid="portal-receipt-history-btn"]').click();

        // Assert — Both Demo and Partnership appear in History with zero horizontal overflow at 360px & 1280px
        cy.get('[data-testid="portal-history-panel"]').should("be.visible");
        cy.get('[data-testid="portal-filter-partnership"]').click();
        cy.contains(partnershipTopic).should("be.visible");
        cy.contains("Kerja Sama & RAB").should("be.visible");

        for (const width of [360, 1280] as const) {
          cy.viewport(width, 800);
          cy.window().then((win) => {
            win.scrollTo(200, 0);
            expect(win.scrollX, `/portal @ ${width}px scrollX`).to.eq(0);
            expect(win.document.documentElement.scrollWidth).to.be.at.most(win.innerWidth);
          });
        }
        cy.viewport(1280, 800);

        // Act — Admin logs into /admin, sees the customer's Partnership inquiry, and updates status to DEMO_SCHEDULED
        loginToAdmin(adminEmail, adminPassword);
        cy.intercept("PUT", "/api/inquiry").as("adminUpdateCustomerInquiry");
        cy.get('[data-testid="admin-sidebar"] [data-testid="cms-tab-inquiries"]').click();
        cy.get('[data-testid="cms-inquiries-panel"]').should("be.visible");
        cy.contains("tr", partnershipTopic)
          .should("be.visible")
          .and("contain.text", "Kerja Sama & RAB")
          .within(() => {
            cy.get("select").select("DEMO_SCHEDULED");
          });
        cy.wait("@adminUpdateCustomerInquiry").its("response.statusCode").should("eq", 200);

        // Assert — Customer returns to /portal and immediately sees the synced status from Admin
        cy.visit("/portal");
        cy.get('[data-testid="portal-workspace"]').should("be.visible");
        cy.get('[data-testid="portal-sidebar"] [data-testid="portal-nav-history"]').click();
        cy.contains('[data-testid^="portal-inquiry-card-"]', partnershipTopic)
          .should("be.visible")
          .and("contain.text", "Jadwal Demo");
      });
    });

    it("should render Interactive Portable Engine 3D CAD Studio on /fitur with zero horizontal overflow", () => {
      cy.visit("/");
      cy.get('[data-testid="home-portable-cad-link"]').should("be.visible").click();
      cy.location("pathname").should("eq", "/fitur");

      cy.get('[data-testid="cbt-capabilities-section"]').should("be.visible");
      cy.contains("Dokumentasi 7 Fitur Utama Aksaventra CBT").should("be.visible");
      cy.get('[data-testid="cbt-filter-proctoring-keamanan"]').click();
      cy.get('[data-testid="cbt-pillar-card-proctoring-keamanan"]').should("be.visible");
      cy.get('[data-testid="cbt-filter-all"]').click();

      cy.get('[data-testid="portable-cad-studio"]', { timeout: 15000 }).should("be.visible");
      cy.contains("3D CAD Studio • Portable CBT Core (500 User)").should("be.visible");
      cy.contains("Dimensi: 240 × 175 × 42 mm").should("be.visible");

      cy.get('[data-testid="cad-view-top"]').click();
      cy.contains("POV 1: ATAS (TOP VIEW)").should("be.visible");
      cy.get('[data-testid="cad-view-quad"]').click();

      cy.get('[data-testid="cad-toggle-xray"]').click();
      cy.get('[data-testid="cad-toggle-rotate"]').click();
      cy.get('[data-testid="cad-toggle-dims"]').click();

      cy.contains("button", "MikroTik hEX S").click();
      cy.get('[data-testid="cad-inspector-card"]')
        .should("be.visible")
        .and("contain.text", "MikroTik hEX S (E60iUGS)");

      cy.contains("button", "100% Explode").click();
      cy.contains("100%").should("be.visible");

      for (const width of [360, 1280] as const) {
        cy.viewport(width, 800);
        cy.window().then((win) => {
          win.scrollTo(200, 0);
          expect(win.scrollX, `/fitur @ ${width}px scrollX`).to.eq(0);
          expect(win.document.documentElement.scrollWidth).to.be.at.most(win.innerWidth);
        });
      }
      cy.viewport(1440, 900);
    });
  });
});
