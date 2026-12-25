import { expect, test } from "@playwright/test";

test.describe("editorial portfolio profile and shell", () => {
  test("@mobile navigation drawer dismisses after route selection and marks Resume current", async ({ page }) => {
    await page.goto("/about");
    const trigger = page.getByRole("button", { name: "Navigation", exact: true });
    await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
    await trigger.click();
    let dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: "Resume", exact: true }).click();
    await expect(page).toHaveURL(/\/resume\/?$/);
    await expect(dialog).toBeHidden();
    await trigger.click();
    dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("link", { name: "Resume", exact: true })).toHaveAttribute("aria-current", "page");
    await dialog.getByRole("button", { name: "Close navigation" }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("@mobile contact targets remain 44px and no horizontal overflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 780 });
    await page.goto("/contact");
    for (const selector of ["#name", "#email", "#message"]) {
      const box = await page.locator(selector).boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
    expect((await page.getByRole("button", { name: "Send message" }).boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  });

  test("reduced-motion first load has no hydration mismatch or translated content", async ({ page }) => {
    const hydrationWarnings: string[] = [];
    page.on("console", (message) => {
      if (/hydration|hydrated.*match/i.test(message.text())) hydrationWarnings.push(message.text());
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/about");
    await expect(page.getByRole("button", { name: "Search", exact: true })).toBeEnabled();
    await expect(page.locator("main h1")).toBeVisible();
    const transforms = await page.locator("main h1").evaluate((node) => {
      const values: string[] = [];
      let element: HTMLElement | null = node as HTMLElement;
      while (element) {
        values.push(getComputedStyle(element).transform);
        element = element.parentElement;
      }
      return values;
    });
    expect(transforms.every((value) => value === "none" || value === "matrix(1, 0, 0, 1, 0, 0)")).toBe(true);
    expect(hydrationWarnings).toEqual([]);
  });

  test("resume does not repeat the same introduction when the profile repeats the positioning", async ({ page }) => {
    test.skip(process.env.PORTFOLIO_LEGACY_FIXTURE !== "1", "Uses the read-only profile fixture");
    await page.goto("/resume");
    await expect(page.locator(".print-resume").getByText("I coordinate IT and network infrastructure projects and build web products.", { exact: true })).toHaveCount(1);
    await expect(page.locator(".print-resume")).toContainText("I studied Informatics and conducted academic UX research.");
  });

  test("print resume is dark ink even when the site has dark theme active", async ({ page }) => {
    await page.goto("/resume");
    const theme = page.getByRole("button", { name: /Switch to (dark|light) mode/ }).first();
    await expect(theme).toBeEnabled();
    if ((await theme.getAttribute("aria-label")) === "Switch to dark mode") await theme.click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.emulateMedia({ media: "print" });
    const article = page.locator(".print-resume");
    await expect(article).toBeVisible();
    await expect(article.locator("h1")).toHaveCSS("color", "rgb(17, 17, 17)");
    await expect(article.locator("header p").first()).toHaveCSS("color", "rgb(68, 68, 68)");
    await expect(page.locator("footer")).toBeHidden();
  });
});
