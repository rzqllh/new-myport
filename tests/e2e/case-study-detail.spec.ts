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
    await expect(page.locator("main")).not.toContainText("Project scope diagram");
    await expect(page.getByRole("button", { name: /^View image:/ })).toHaveCount(0);
    await expect(page.locator("main img")).toHaveCount(1); // Real related project cover, not invented case media.
    await expect(page.getByRole("heading", { name: "More work" })).toBeVisible();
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


test("legacy authored headings have semantic and stable anchors; markup stays literal", async ({ page }) => {
  test.skip(process.env.PORTFOLIO_LEGACY_FIXTURE !== "1", "Uses isolated public content fixture");
  await page.goto("/work/fixture-workspace");
  await expect(page.getByRole("heading", { name: "How it works", exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Configure a project", level: 2 })).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "Café & symbols!", level: 2 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Empty trailing heading" })).toHaveCount(0);
  await expect(page.getByText("An introduction before the authored sections.", { exact: true })).toBeVisible();
  await expect(page.getByText("Literal <b>markup</b> and [a link](https://example.test) stay as text.", { exact: true })).toBeVisible();
  await expect(page.locator("main a[href='https://example.test']")).toHaveCount(0);
  await expect(page.locator("main b").filter({ hasText: "markup" })).toHaveCount(0);
  const nav = page.getByRole("navigation", { name: "Contents" });
  await expect(nav.locator('a[href="#story-configure-a-project"]')).toHaveCount(1);
  const second = nav.locator('a[href="#story-configure-a-project-2"]');
  await expect(second).toHaveCount(1);
  await second.click();
  await expect(page).toHaveURL(/#story-configure-a-project-2$/);
  await expect(page.locator("#story-configure-a-project-2")).toHaveCount(1);
  await expect(page.locator("#story-cafe-symbols")).toHaveCount(1);
  await page.goto("/work/fixture-workspace#story-cafe-symbols");
  await expect(page.locator("#story-cafe-symbols-heading")).toBeVisible();
  await expect(page.locator("main")).not.toContainText("## Configure a project");
});
