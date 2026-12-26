import { expect, test } from "@playwright/test";

test.describe("editorial collections", () => {
  test.skip(process.env.PORTFOLIO_LEGACY_FIXTURE !== "1", "Uses isolated public content");

  test("Work preserves no-media listing and shareable filters", async ({ page }) => {
    await page.goto("/work");
    await expect(page.getByRole("link", { name: "Yomirra", exact: true })).toBeVisible();
    await expect(page.locator("article").first().locator("[data-compact]")).toHaveCount(0);
    await expect(page.locator("article").first().locator("img")).toHaveCount(0);
    await page.getByRole("link", { name: /^Tools/ }).click();
    await expect(page).toHaveURL(/type=tool/);
    await expect(page.getByRole("link", { name: "Arcwrit", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Yomirra", exact: true })).toHaveCount(0);
    await page.goBack();
    await expect(page.getByRole("link", { name: "Yomirra", exact: true })).toBeVisible();
    await page.goForward();
    await expect(page.getByRole("link", { name: "Yomirra", exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: /^Tools/ })).toHaveAttribute("aria-current", "true");
    await page.getByRole("searchbox", { name: "Search projects" }).fill("no-matching-text");
    await page.getByRole("button", { name: "Search work" }).click();
    await expect(page.getByText("No projects match these filters.")).toBeVisible();
    await page.getByRole("link", { name: "Clear filters" }).click();
    await expect(page.getByRole("link", { name: "Yomirra", exact: true })).toBeVisible();
    await page.goto("/work?type=tool&q=arcwrit");
    await page.getByRole("link", { name: "Bahasa Indonesia" }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/id\/work\?q=arcwrit&type=tool$/);
    await expect(page.getByRole("searchbox", { name: "Cari proyek" })).toHaveValue("arcwrit");
    await expect(page.getByRole("link", { name: "Arcwrit", exact: true })).toHaveAttribute("href", "/work/fixture-tool");
    await expect(page.locator("main article")).toHaveCount(1);
    await expect(page.locator("main article")).toHaveAttribute("lang", "en");
  });

  test("archive reserves evidence geometry while image is slow", async ({ page }) => {
    let release!: () => void;
    const hold = new Promise<void>(resolve => { release = resolve; });
    await page.route("**/work-evidence/arcwrit-cli-1440.webp", async route => { await hold; await route.continue(); });
    await page.goto("/work?type=tool", { waitUntil: "domcontentloaded" });
    const article = page.locator("main article");
    const image = article.locator("img");
    const heading = article.getByRole("heading", { name: "Arcwrit" });
    await expect(image).toHaveCount(1);
    const before = await heading.boundingBox();
    const imageBefore = await image.boundingBox();
    release();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
    const after = await heading.boundingBox();
    expect(imageBefore!.height).toBeGreaterThan(100);
    expect(Math.abs(before!.y - after!.y)).toBeLessThanOrEqual(2);
    await page.getByRole("link", { name: /^All work/ }).click();
    await page.goBack();
    await expect(page.getByRole("heading", { name: "Arcwrit" })).toBeVisible();
  });

  test("legacy article exposes an honest Indonesian fallback and reading navigation", async ({ page }) => {
    await page.goto("/insights");
    const article = page.getByRole("link", { name: /Evaluating mobile banking interfaces/ });
    await expect(article).toBeVisible();
    await article.click();
    await expect(page).toHaveURL(/\/insights\/fixture-insight\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Evaluating mobile banking interfaces/);
    await expect(page.getByText("Start with an observable user task.")).toBeVisible();
    await expect(page.getByRole("link", { name: "All insights" })).toBeVisible();
    await page.goto("/id/insights/fixture-insight");
    await expect(page.getByRole("heading", { name: "Terjemahan belum tersedia" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Lihat versi bahasa Inggris" })).toHaveAttribute("href", "/insights/fixture-insight");
  });

  test("@mobile editorial collections reflow with dark mode and reduced motion", async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    for (const route of ["/work", "/insights", "/insights/fixture-insight", "/id/work"]) {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
      await page.screenshot({ path: testInfo.outputPath(`${route.replaceAll("/", "_")}.png`), fullPage: true, animations: "disabled" });
    }
  });
});
