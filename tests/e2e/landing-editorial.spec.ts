import { expect, test } from "@playwright/test";

test.describe("editorial landing", () => {
  test.skip(process.env.PORTFOLIO_LEGACY_FIXTURE !== "1", "Uses isolated published-content fixtures");

  test("leads with identity and does not invent images for projects without media", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hafizh Rizqullah Prasetya");
    await expect(page.getByRole("link", { name: "View work", exact: true })).toHaveAttribute("href", "/work");
    const section = page.getByRole("region", { name: "Selected work" });
    await expect(section.getByRole("article")).toHaveCount(2);
    await expect(page.locator("main img[src=\"/work-evidence/arcwrit-cli-1440.webp\"]")).toHaveCount(1);
    await expect(page).toHaveTitle("Hafizh Rizqullah Prasetya");
    await expect(section.getByRole("figure")).toHaveCount(0);
    await expect(section.getByText("Project artwork", { exact: true })).toHaveCount(0);
    const featured = section.getByRole("link", { name: "Yomirra", exact: true });
    await expect(featured).toHaveCount(1);
    await featured.focus();
    await expect(featured).toBeFocused();
    await featured.press("Enter");
    await expect(page).toHaveURL(/\/work\/fixture-reader$/);
  });

  test("@mobile preserves reflow, local language disclosure, and reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const section = page.getByRole("region", { name: "Selected work" });
    await expect(section.getByRole("link", { name: "Yomirra", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
    await page.goto("/id");
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
    await expect(page.getByRole("link", { name: "Lihat versi bahasa Inggris" }).first()).toHaveAttribute("href", "/work");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  });
});
