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

test("the Luvé screenshot is published (owner's request)", async ({ page, request }) => {
  const response = await request.get("/images/projects/fashion-store-home.webp");
  expect(response.status()).toBe(200);

  await page.goto("/projects/fashion-ecommerce-store");
  await expect(page.locator('img[src*="fashion-store-home"]').first()).toBeAttached();
});

test("the projects showcase lists every project with role, status and links", async ({ page, request }) => {
  await page.goto("/projects");
  const showcase = page.locator("#projects");
  const titles = [
    "FuelEx",
    "PTE Preparation Platform",
    "IELTS Preparation Platform",
    "IELTS & PTE Mobile Applications",
    "Fresho",
    "Luvé Fashion E-commerce Store",
  ];
  for (const title of titles) {
    const block = showcase.getByRole("article", { name: title, exact: true });
    await expect(block).toBeVisible();
    await expect(block.getByText("My role")).toBeVisible();
  }
  // Every case-study link resolves.
  const hrefs = await showcase.locator('article a[href^="/projects/"]').evaluateAll((links) =>
    Array.from(new Set(links.map((link) => link.getAttribute("href") ?? "")))
  );
  expect(hrefs.length).toBeGreaterThanOrEqual(4);
  for (const href of hrefs) {
    expect((await request.get(href)).status(), href).toBe(200);
  }
  // No horizontal overflow at this viewport.
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);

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

test("Luvé links to its live demo", async ({ page }) => {
  await page.goto("/projects/fashion-ecommerce-store");
  await expect(page.locator('a[href="https://luve-lilac.vercel.app/"]').first()).toBeVisible();
  await page.goto("/projects");
  const live = page.getByRole("article", { name: "Luvé Fashion E-commerce Store" }).getByRole("link", { name: /Live demo/ });
  await expect(live).toHaveAttribute("target", "_blank");
  await expect(live).toHaveAttribute("rel", /noopener/);
});

test("every project screenshot is shown and opens in the viewer", async ({ page }) => {
  await page.goto("/projects");
  const fuelex = page.locator("#projects").getByRole("article", { name: "FuelEx", exact: true });
  // FuelEx has 7 screenshots: the hero plus 6 in the grid.
  await expect(fuelex.getByRole("button", { name: /^Open screenshot \d+ of 7/ })).toHaveCount(7);

  await fuelex.getByRole("button", { name: /^Open screenshot 1 of 7/ }).click();
  const viewer = page.getByRole("dialog", { name: "FuelEx screenshots" });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByText("1 / 7")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText("2 / 7")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(viewer.getByText("7 / 7")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
});

test("Fresho shows its showcase images and all 19 app screens", async ({ page }) => {
  await page.goto("/projects");
  const fresho = page.locator("#projects").getByRole("article", { name: "Fresho", exact: true });
  await expect(fresho.getByRole("button", { name: /^Open screenshot \d+ of 24/ })).toHaveCount(24);
  await expect(fresho.getByRole("list", { name: "Fresho app screens" }).getByRole("listitem")).toHaveCount(19);
});
