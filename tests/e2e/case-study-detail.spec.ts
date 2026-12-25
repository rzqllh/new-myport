import { expect, test } from "@playwright/test";

test.describe("editorial project detail", () => {
  test.skip(process.env.PORTFOLIO_LEGACY_FIXTURE !== "1", "Uses isolated public content fixture");

  test("no-media case remains readable and provides real project context", async ({ page }) => {
    await page.goto("/work/fixture-reader");
    await expect(page.getByRole("heading", { name: "Yomirra", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
    await expect(page.getByText("The reader tracks title and chapter identity", { exact: false })).toBeVisible();
    await expect(page.locator("main")).toContainText("Technology");
    await expect(page.locator("main")).not.toContainText("Image unavailable");
    await expect(page.getByRole("heading", { name: "Keep exploring" })).toBeVisible();
    await expect(page.locator("main").getByRole("link", { name: "Lumina", exact: true })).toHaveAttribute("href", "/work/fixture-workspace");
  });

  test("gallery uses actual media, supports keyboard browsing, and restores focus", async ({ page }) => {
    await page.goto("/work/fixture-workspace");
    const cover = page.getByRole("button", { name: "View image: Fixture project cover", exact: true });
    const first = page.getByRole("button", { name: "View image: Fixture workspace overview", exact: true });
    await expect(cover).toBeVisible();
    await expect(first).toBeVisible();
    await expect(page.getByRole("heading", { name: "Project gallery" })).toBeVisible();
    const images = page.locator("main img");
    for (const image of await images.all()) await image.scrollIntoViewIfNeeded();
    await expect.poll(async () => images.evaluateAll(elements => elements.every(element => (element as HTMLImageElement).complete && (element as HTMLImageElement).naturalWidth > 0))).toBe(true);
    await first.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "View image" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("img", { name: "Fixture workspace overview" })).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByRole("img", { name: "Fixture deliverable view" })).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(dialog.getByRole("img", { name: "Fixture workspace overview" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(first).toBeFocused();
  });

  test("@mobile narrow case-study surfaces reflow without clipping", async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 760 });
    for (const slug of ["fixture-reader", "fixture-workspace", "fixture-tool"]) {
      await page.goto("/work/" + slug);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
      await page.screenshot({ path: testInfo.outputPath(slug + "-320.png"), fullPage: true, animations: "disabled" });
    }
  });
});
