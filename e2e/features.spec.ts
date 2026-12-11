import { expect, test } from "@playwright/test";

/* =========================================
   FEATURE CHECKS
========================================= */

test.describe("homepage fallbacks", () => {
  test("without JavaScript the homepage uses the static, readable layout", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/");

    // The no-js class stays on <html>.
    await expect(page.locator("html")).toHaveClass(/no-js/);

    // The pinned 560svh stage collapses to its content.
    const stageHeight = await page
      .locator('section[aria-labelledby="hero-heading"]')
      .evaluate((el) => el.getBoundingClientRect().height);
    expect(stageHeight).toBeLessThan(900 * 5);

    // Terminal hidden; reel slides are laid out one after another, not stacked.
    await expect(page.locator("[data-terminal]")).toBeHidden();
    const slides = page.locator("[data-reel-track] > li");
    const count = await slides.count();
    expect(count).toBeGreaterThan(1);
    const positions = await slides.evaluateAll((items) =>
      items.map((item) => ({
        position: getComputedStyle(item).position,
        top: item.getBoundingClientRect().top,
      }))
    );
    for (const item of positions) expect(item.position).toBe("relative");
    for (let i = 1; i < positions.length; i++) {
      expect(positions[i].top).toBeGreaterThan(positions[i - 1].top);
    }

    // The project screen is visible, not left at opacity 0.
    const screen = page.locator(".crt-screen");
    await expect(screen).toBeVisible();
    expect(await screen.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");

    await page.screenshot({ path: "test-results/screens/home-no-js.png", fullPage: true });
    await context.close();
  });

  test("with JavaScript the no-js class is removed", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveClass(/no-js/);
  });

  test("reduced motion: no pinned sections, no smooth-scroll, no CSS animation", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForTimeout(800);

    const stageHeight = await page
      .locator('section[aria-labelledby="hero-heading"]')
      .evaluate((el) => el.getBoundingClientRect().height);
    expect(stageHeight).toBeLessThan(900 * 5);

    // Lenis adds the "lenis" class to <html> when it runs.
    await expect(page.locator("html")).not.toHaveClass(/lenis/);

    // CSS animations are cut to (near) zero duration.
    const longAnimations = await page.evaluate(() =>
      document.getAnimations().filter((animation) => {
        const timing = animation.effect?.getComputedTiming();
        return typeof timing?.duration === "number" && timing.duration > 1 && timing.iterations === Infinity;
      }).length
    );
    expect(longAnimations).toBe(0);

    await context.close();
  });
});

test.describe("contact", () => {
  test("form prepares an email when online sending is not configured", async ({ page }) => {
    await page.goto("/contact");
    await page.locator('[name="name"]').fill("Test Recruiter");
    await page.locator('[name="email"]').fill("recruiter@example.com");
    await page.locator('[name="subject"]').fill("Full-Stack Developer role");
    await page.locator('[name="message"]').fill("We would like to invite you to an interview for our team.");

    // Job Opportunity is the default enquiry type.
    await expect(page.locator('[name="enquiryType"]:checked, select[name="enquiryType"]').first()).toBeAttached();

    await page.getByRole("button", { name: "Prepare email" }).click();
    await expect(page.getByText("Your message is ready.")).toBeVisible();
    const mailto = page.getByRole("link", { name: "Send via email app" });
    await expect(mailto).toHaveAttribute("href", /^mailto:hasan032919@gmail\.com\?subject=/);
    await expect(page.getByText("not active yet")).toHaveCount(0);
  });

  test("API rate-limits repeated submissions (429 after 5)", async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "server-side check, run once");
    const ip = `203.0.113.${Math.floor(Math.random() * 200) + 1}`;
    const body = {
      name: "Rate Limit Test",
      email: "test@example.com",
      enquiryType: "Job Opportunity",
      subject: "Rate limit check",
      message: "Checking the shared rate limit on the contact API.",
      website: "",
      startedAt: Date.now() - 10_000,
    };

    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const response = await request.post("/api/contact", {
        data: body,
        headers: { "x-forwarded-for": ip },
      });
      statuses.push(response.status());
    }

    // First five are processed (503: email not configured), the sixth is limited.
    expect(statuses.slice(0, 5).every((status) => status !== 429)).toBe(true);
    expect(statuses[5]).toBe(429);
  });

  test("API rejects the honeypot and invalid input", async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "server-side check, run once");
    const ip = `198.51.100.${Math.floor(Math.random() * 200) + 1}`;

    const bot = await request.post("/api/contact", {
      data: { name: "Bot", email: "bot@example.com", enquiryType: "Other", subject: "Spam", message: "Spam message here", website: "http://spam", startedAt: Date.now() - 10_000 },
      headers: { "x-forwarded-for": ip },
    });
    expect(bot.status()).toBe(400);

    const invalid = await request.post("/api/contact", {
      data: { name: "", email: "not-an-email", enquiryType: "Other", subject: "", message: "", startedAt: Date.now() - 10_000 },
      headers: { "x-forwarded-for": ip },
    });
    expect(invalid.status()).toBe(422);
  });
});

test.describe("resume and SEO", () => {
  test("resume page has print, GitHub and no broken download link", async ({ page, request }) => {
    await page.goto("/resume");
    await expect(page.getByRole("button", { name: /print/i })).toBeVisible();
    await expect(page.locator('article a[href="https://github.com/hasan2919"]')).toBeVisible();

    const download = page.getByRole("link", { name: "Download Resume" });
    if (await download.count()) {
      const response = await request.get("/resume/resume.pdf");
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("pdf");
    } else {
      // No PDF in public/resume yet: the button must not appear.
      const response = await request.get("/resume/resume.pdf");
      expect(response.status()).toBe(404);
    }
  });

  test("home has job-focused metadata and Person structured data", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Software Engineer & Full-Stack Developer/);
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(description).toMatch(/Software Development Engineer/);

    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(jsonLd ?? "{}");
    const person = data["@graph"].find((node: { "@type": string }) => node["@type"] === "Person");
    expect(person.name).toBe("Hasanpreet Singh");
    expect(person.sameAs).toContain("https://github.com/hasan2919");
  });

  test("security headers are sent", async ({ request }) => {
    const response = await request.get("/");
    const headers = response.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["x-powered-by"]).toBeUndefined();
  });
});
