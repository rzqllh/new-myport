import { expect, test } from "@playwright/test";

test.describe("legacy portfolio presentation", () => {
  test.skip(process.env.PORTFOLIO_LEGACY_FIXTURE !== "1", "Uses an isolated, read-only content fixture");

  test("work overview, detail and language fallback preserve real content boundaries", async ({ page }) => {
    await page.goto("/work");
    await expect(page.getByRole("link", { name: "Yomirra", exact: true })).toBeVisible();
    await expect(page.getByText("The reader tracks title and chapter identity", { exact: false })).toHaveCount(0);
    await page.getByRole("link", { name: "Yomirra", exact: true }).click();
    await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
    await expect(page.getByText("The reader tracks title and chapter identity", { exact: false })).toBeVisible();
    await expect(page.locator("main")).not.toContainText("Additional case-study material");
    await page.goto("/id/work");
    await expect(page.getByText("Daftar berikut ditampilkan dalam bahasa Inggris", { exact: false })).toBeVisible();
    await expect(page.getByRole("link", { name: "Yomirra", exact: true })).toHaveAttribute("href", "/work/fixture-reader");
    await expect(page.locator("article").first()).toHaveAttribute("lang", "en");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await page.goto("/id/work/fixture-reader");
    await expect(page.getByRole("heading", { name: "Terjemahan belum tersedia" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Lihat versi bahasa Inggris" })).toHaveAttribute("href", "/work/fixture-reader");
  });

  for (const width of [320, 390, 768, 1024, 1440]) {
    const marker = width < 500 ? "@mobile" : "";
    test(`${marker} visual audit ${width}px`, async ({ page }, testInfo) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
      for (const route of ["/", "/work", "/work/fixture-reader", "/about", "/resume", "/insights", "/contact", "/id/work"]) {
        const response = await page.goto(route, { waitUntil: "domcontentloaded" });
        expect(response?.status()).toBe(200);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        const layout = await page.evaluate(() => ({
          width: document.documentElement.scrollWidth,
          invisibleAncestor: (() => { let element: HTMLElement | null = document.querySelector("h1"); while (element) { if (getComputedStyle(element).opacity === "0") return true; element = element.parentElement; } return false; })(),
        }));
        expect(layout.width).toBeLessThanOrEqual(width + 1);
        expect(layout.invisibleAncestor).toBe(false);
        if (width < 500) {
          const nav = page.getByRole("button", { name: route.startsWith("/id") ? "Navigasi" : "Navigation", exact: true });
          expect((await nav.boundingBox())?.height).toBeGreaterThanOrEqual(44);
        }
        if ([390, 1440].includes(width)) {
          await page.screenshot({ path: testInfo.outputPath(`${route.replaceAll("/", "_") || "home"}.png`), fullPage: true, animations: "disabled" });
        }
      }
    });
  }
});
