import { test } from "@playwright/test";

/* =========================================
   VISUAL SNAPSHOTS FOR MANUAL REVIEW
   Saved to test-results/screens/<project>/.
   Not compared automatically.
========================================= */

const PAGES = [
  { name: "home", path: "/" },
  { name: "projects", path: "/projects" },
  { name: "fuelex", path: "/projects/fuelex-crm" },
  { name: "fashion", path: "/projects/fashion-ecommerce-store" },
  { name: "contact", path: "/contact" },
  { name: "resume", path: "/resume" },
  { name: "experience", path: "/experience" },
  { name: "about", path: "/about" },
];

for (const { name, path } of PAGES) {
  test(`snapshot ${name}`, async ({ page }, testInfo) => {
    await page.goto(path);
    await page.waitForTimeout(1200);
    const dir = `test-results/screens/${testInfo.project.name}`;
    await page.screenshot({ path: `${dir}/${name}-top.png` });

    if (name === "home") {
      // Walk through the pinned homepage sections.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      const steps = [0.08, 0.16, 0.3, 0.45, 0.62, 0.8, 0.97];
      for (const [index, fraction] of steps.entries()) {
        await page.evaluate((y) => window.scrollTo(0, y), Math.round(height * fraction));
        await page.waitForTimeout(900);
        await page.screenshot({ path: `${dir}/${name}-scroll-${index + 1}.png` });
      }
    } else {
      await page.screenshot({ path: `${dir}/${name}-full.png`, fullPage: true });
    }
  });
}
