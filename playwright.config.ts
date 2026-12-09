import { defineConfig, devices } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";

/**
 * Playwright + Gherkin (playwright-bdd) configuration.
 *
 * playwright-bdd turns every .feature file into a regular Playwright spec file
 * (in .features-gen/) before the run. That means we keep all Playwright
 * features: fixtures, parallel workers, retries, traces, HTML report, UI mode.
 */

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

// Each project gets its own feature folder and its own generated output folder.
const uiTestDir = defineBddConfig({
  features: "playwright_tests/features/ui/**/*.feature",
  steps: ["playwright_tests/fixtures/**/*.ts", "playwright_tests/steps/common/**/*.ts", "playwright_tests/steps/ui/**/*.ts"],
  outputDir: ".features-gen/ui",
});

const apiTestDir = defineBddConfig({
  features: "playwright_tests/features/api/**/*.feature",
  steps: ["playwright_tests/fixtures/**/*.ts", "playwright_tests/steps/api/**/*.ts"],
  outputDir: ".features-gen/api",
});

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  // On CI the "github" reporter adds failure annotations to the pull request.
  reporter: process.env.CI
    ? [["github"], ["list"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],

  use: {
    baseURL: BASE_URL,
    testIdAttribute: "data-testid",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    {
      name: "ui",
      testDir: uiTestDir,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      // API tests don't need a browser: they only use Playwright's `request` fixture.
      name: "api",
      testDir: apiTestDir,
    },
  ],

  // Starts the app (Vite on :3000 + Express API on :3001) when it is not already running.
  // Set BASE_URL to run against another environment (e.g. a Vercel deployment) instead.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "pnpm dev",
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
