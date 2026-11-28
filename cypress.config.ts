import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000",
    specPattern: "src/e2e/tests/**/*.cy.{ts,tsx}",
    supportFile: "src/e2e/support/e2e.ts",
    fixturesFolder: "src/e2e/fixtures",
    videosFolder: "cypress/videos",
    screenshotsFolder: "cypress/screenshots",
    viewportWidth: 1440,
    viewportHeight: 900,
    defaultCommandTimeout: 8000,
    video: false,
  },
});
