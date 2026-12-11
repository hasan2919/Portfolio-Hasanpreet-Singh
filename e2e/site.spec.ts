import { expect, test, type Page } from "@playwright/test";

/* =========================================
   SITE-WIDE CHECKS
   Run in every project (desktop, tablet, mobile).
========================================= */

const ROUTES = [
  "/",
  "/about",
  "/experience",
  "/projects",
  "/projects/pte-preparation-platform",
  "/projects/ielts-preparation-platform",
  "/projects/fuelex-crm",
  "/projects/fashion-ecommerce-store",
  "/contact",
  "/resume",
];

const GITHUB_URL = "https://github.com/hasan2919";

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(`console: ${message.text()}`);
    }
  });
  return errors;
}

for (const route of ROUTES) {
  test(`${route} renders without errors or horizontal overflow`, async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto(route, { waitUntil: "load" });

    expect(response?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeAttached();
    await expect(page.locator("h1")).toHaveCount(1);

    // Let client effects (3D desk, canvas) run.
    await page.waitForTimeout(800);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, "page is wider than the viewport").toBeLessThanOrEqual(1);

    expect(errors).toEqual([]);
  });
}

test("unknown routes return 404", async ({ page }) => {
  const response = await page.goto("/services");
  expect(response?.status()).toBe(404);
});

test("GitHub profile is linked in the footer and contact page", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator(`footer a[href="${GITHUB_URL}"]`)).toHaveCount(1);
  await expect(page.locator(`main a[href="${GITHUB_URL}"]`).first()).toBeVisible();
});

test("GitHub is in the header (desktop/tablet) or the mobile menu (mobile)", async ({ page, isMobile }) => {
  await page.goto("/about");

  if (isMobile) {
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();
    await expect(menu.locator(`a[href="${GITHUB_URL}"]`)).toBeVisible();
    // Opens in a new tab safely.
    await expect(menu.locator(`a[href="${GITHUB_URL}"]`)).toHaveAttribute("rel", /noopener/);
  } else {
    const link = page.locator(`header a[href="${GITHUB_URL}"]`);
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("target", "_blank");
  }
});

test("the Luvé screenshot is not published", async ({ page, request }) => {
  const response = await request.get("/images/projects/fashion-store-home.jpg");
  expect(response.status()).toBe(404);

  await page.goto("/projects/fashion-ecommerce-store");
  await expect(page.locator('img[src*="fashion-store-home"]')).toHaveCount(0);
});

test("FuelEx shows the confirmed role and stack", async ({ page }) => {
  await page.goto("/projects/fuelex-crm");
  await expect(page.getByText("Product Owner & Full-Stack Developer").first()).toBeVisible();
  for (const tech of ["Next.js", "SQLite", "Playwright", "PWA"]) {
    await expect(page.locator("aside").getByText(tech, { exact: true })).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "What I built" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "System flow" })).toBeVisible();
});

test("projects without a confirmed stack hide the technologies box", async ({ page }) => {
  await page.goto("/projects/fashion-ecommerce-store");
  await expect(page.getByRole("heading", { name: "Technologies" })).toHaveCount(0);
  await expect(page.getByText("published after confirmation")).toHaveCount(0);
});
