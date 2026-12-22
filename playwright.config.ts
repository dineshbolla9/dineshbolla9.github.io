import { defineConfig, devices } from "@playwright/test";

const PORT = 3211;
const base = process.env.PLAYWRIGHT_BASE_URL || `http://localhost:${PORT}`;

// Tests run against the static export (`npm run build` first), which is exactly what GitHub Pages serves.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: base, trace: "retain-on-failure" },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : { command: `npx serve out -l ${PORT} --no-clipboard`, url: base, reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1280, height: 800 } } },
    { name: "iphone", use: { ...devices["iPhone 14"] } },
  ],
});
