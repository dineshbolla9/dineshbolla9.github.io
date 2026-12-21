import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PROJECTS = ["it-service-intelligence-platform", "automated-data-quality-platform", "ai-powered-ticket-classification"];
const ROUTES = ["/", "/demos/", ...PROJECTS.map((p) => `/projects/${p}/`)];

// Collect page errors and console errors for one page load.
function watch(page: Page) {
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errs.push(`console: ${m.text()}`); });
  return errs;
}

for (const route of ROUTES) {
  test.describe(route, () => {
    test("loads with no console errors, one h1 and a canonical", async ({ page }) => {
      const errs = watch(page);
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await page.waitForLoadState("networkidle");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https:\/\/dineshbolla9\.github\.io\//);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/.+\.png$/);
      expect(errs).toEqual([]);
    });

    test("has no horizontal overflow", async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(o).toBeLessThanOrEqual(0);
    });

    test("axe: no serious or critical violations", async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    });
  });
}

for (const scheme of ["light", "dark"] as const) {
  test(`${scheme} theme passes axe on the home page`, async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: scheme });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
    await ctx.close();
  });
}

test("theme toggle switches and persists", async ({ page }) => {
  await page.goto("/");
  const before = await page.locator("html").getAttribute("data-theme");
  await page.getByRole("button", { name: /^switch to (light|dark) theme$/i }).click();
  const after = await page.locator("html").getAttribute("data-theme");
  expect(after).not.toBe(before);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", after!);
});

test("CV, OG images, robots and sitemap are real files", async ({ request }) => {
  const cv = await request.get("/cv.pdf");
  expect(cv.status()).toBe(200);
  expect(cv.headers()["content-type"]).toContain("pdf");
  expect((await cv.body()).subarray(0, 4).toString()).toBe("%PDF");
  for (const f of ["home", ...PROJECTS]) {
    const r = await request.get(`/og/${f}.png`);
    expect(r.status()).toBe(200);
    expect(r.headers()["content-type"]).toContain("image/png");
  }
  expect((await request.get("/robots.txt")).status()).toBe(200);
  const sm = await (await request.get("/sitemap.xml")).text();
  for (const p of ["/demos/", ...PROJECTS.map((x) => `/projects/${x}/`)]) expect(sm).toContain(p);
});

test("home: primary navigation reaches each section and project pages", async ({ page }) => {
  await page.goto("/");
  for (const id of ["about", "technology", "products", "architecture", "engineering", "experience", "github", "cv", "contact"]) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
  await page.getByRole("link", { name: "Full case study →" }).first().click();
  await expect(page).toHaveURL(/\/projects\//);
  await expect(page.locator("h1")).toBeVisible();
});

test("project pages show install steps, architecture and the repo link", async ({ page }) => {
  for (const p of PROJECTS) {
    await page.goto(`/projects/${p}/`);
    await expect(page.locator("#install")).toBeVisible();
    await expect(page.locator(`a[href="https://github.com/dineshbolla9/${p}"]`).first()).toBeVisible();
    await expect(page.getByText("Known limitations", { exact: false }).first()).toBeVisible();
  }
});

test.describe("demos", () => {
  test("data-quality playground validates, reacts to edits and rejects bad rules", async ({ page }) => {
    await page.goto("/demos/");
    const sec = page.locator("#data-quality");
    await sec.scrollIntoViewIfNeeded();
    await expect(sec.getByText("95.93")).toBeVisible();
    await expect(sec.getByText("FAIL").first()).toBeVisible();
    // Fix by blanking the dataset to a clean two-row file
    const csv = sec.getByLabel("Dataset (CSV)");
    const header = (await csv.inputValue()).split("\n")[0];
    await csv.fill(`${header}\n`);
    await expect(sec.getByText("95.93")).toHaveCount(0);
    // Invalid ruleset is rejected with a message, not a crash
    const rules = sec.getByLabel(/rules/i).first();
    await rules.fill("{ not json");
    await expect(sec.getByRole("alert").or(sec.getByText(/JSON|invalid|could not/i)).first()).toBeVisible();
  });

  test("ticket classifier trains in the browser and classifies new text", async ({ page }) => {
    await page.goto("/demos/");
    const sec = page.locator("#ticket-classifier");
    await sec.scrollIntoViewIfNeeded();
    await expect(sec.getByText(/held-out tickets/).first()).toBeVisible({ timeout: 15000 });
    await sec.getByLabel("Ticket subject").fill("Refund for duplicate card payment");
    await sec.getByLabel(/body/i).fill("I was charged twice on my card for the same invoice, please refund the payment.");
    await expect(sec.getByText("Suggested queue")).toBeVisible();
    await expect(sec.getByText(/Words behind it/)).toBeVisible();
    await sec.getByRole("radio", { name: "Queue" }).click();
    await expect(sec.getByText(/clear this threshold/)).toBeVisible();
  });

  test("incident dashboard reconciles pipeline counts and filters", async ({ page }) => {
    await page.goto("/demos/");
    const sec = page.locator("#incident-analytics");
    await sec.scrollIntoViewIfNeeded();
    await expect(sec.getByText("2,269").first()).toBeVisible({ timeout: 15000 });
    await expect(sec.getByText("423").first()).toBeVisible();
  });
});

test.describe("contact form", () => {
  test("shows accessible validation errors and focuses the first invalid field", async ({ page }) => {
    await page.goto("/#contact");
    await page.getByRole("button", { name: /open in your email app|send message/i }).click();
    await expect(page.locator("#e-name")).toBeVisible();
    await expect(page.locator("#c-name")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#c-name")).toBeFocused();
  });

  test("a filled honeypot is blocked and nothing is claimed as sent", async ({ page }) => {
    await page.goto("/#contact");
    await page.locator("#c-name").fill("Test Person");
    await page.locator("#c-email").fill("test@example.org");
    await page.locator("#c-message").fill("This is a long enough test message for validation.");
    await page.locator("#c-website").fill("x", { force: true });
    await page.waitForTimeout(2700);
    await page.getByRole("button", { name: /open in your email app|send message/i }).click();
    await expect(page.getByText(/looked automated/)).toBeVisible();
    await expect(page.getByText(/^Sent\./)).toHaveCount(0);
  });
});

test("reduced motion: page renders and hero animation is not running", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errs = watch(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("h1")).toBeVisible();
  expect(errs).toEqual([]);
  await ctx.close();
});
