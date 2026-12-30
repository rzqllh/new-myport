import { expect, test } from "@playwright/test";

test.describe("public motion interactions", () => {
  test.skip(process.env.PORTFOLIO_LEGACY_FIXTURE !== "1", "Uses the isolated public content fixture");

  test("primary CTA keeps its hit target stable and honors reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const action = page.locator("[data-magnetic-cta]");
    const content = action.locator("span");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await action.hover();
    const finePointer = await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches);
    expect(finePointer).toBe(true);
    // Pointer movement can precede hydration. Poll fresh real input, not a stale transform.
    await expect.poll(async () => {
      await action.hover();
      const bounds = await action.boundingBox();
      if (!bounds) throw new Error("Missing primary CTA");
      await page.mouse.move(bounds.x + bounds.width * .8, bounds.y + bounds.height * .8);
      return content.evaluate(node => new Promise<number>(resolve => {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const transform = getComputedStyle(node).transform;
          resolve(transform === "none" ? 0 : new DOMMatrix(transform).m41);
        }));
      }));
    }).toBeGreaterThan(0);
    // The first render can still shift the containing hero while images/fonts settle.
    // Establish hydration above, then measure a neutral CTA in its own layout frame.
    await page.mouse.move(0, 0);
    await expect.poll(() => content.evaluate(node => {
      const transform = getComputedStyle(node).transform;
      const matrix = new DOMMatrix(transform === "none" ? undefined : transform);
      return [matrix.m41, matrix.m42];
    })).toEqual([0, 0]);
    await action.evaluate(async node => {
      const hero = node.closest("section");
      if (!hero) throw new Error("Missing hero");
      await Promise.all(Array.from(hero.querySelectorAll("img"), image => image.decode().catch(() => undefined)));
      await document.fonts.ready;
      for (let ancestor: Element | null = node; ancestor; ancestor = ancestor.parentElement) {
        await Promise.all(ancestor.getAnimations().filter(animation => animation.playState === "running" &&
          Number.isFinite(animation.effect?.getComputedTiming().endTime)).map(animation => animation.finished));
      }
    });
    await action.hover();
    const geometry = () => action.evaluate(node => {
      const rect = node.getBoundingClientRect();
      const sibling = node.nextElementSibling;
      if (!sibling) throw new Error("Missing sibling CTA");
      const control = sibling.getBoundingClientRect();
      return {
        x: rect.x - control.x, y: rect.y - control.y,
        width: rect.width, height: rect.height,
        controlWidth: control.width, controlHeight: control.height,
      };
    });
    const before = await geometry();
    const bounds = await action.boundingBox();
    if (!bounds) throw new Error("Missing primary CTA");
    await page.mouse.move(bounds.x + bounds.width * .8, bounds.y + bounds.height * .8);
    await expect.poll(() => content.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).m41)).toBeGreaterThan(0);
    // Compare against the adjacent unmoved CTA: a common page/hero displacement
    // must not be confused with movement of the magnetic button's own hitbox.
    expect(await geometry()).toEqual(before);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => content.evaluate(node => getComputedStyle(node).transform)).toBe("none");
    await action.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/work$/);
  });

  test("project navigation keeps the reading surface mounted and restores history", async ({ page }) => {
    await page.addInitScript(() => {
      if (typeof document.startViewTransition !== "function") return;
      const original = document.startViewTransition.bind(document);
      document.startViewTransition = (...args: Parameters<typeof original>) => {
        document.documentElement.dataset.nativeWorkTransition = "true";
        return original(...args);
      };
    });
    await page.goto("/work");
    const native = await page.evaluate(() => typeof document.startViewTransition === "function");
    const shell = page.locator("[data-public-route]");
    await shell.evaluate(element => element.setAttribute("data-motion-test", "retained"));
    await page.getByRole("link", { name: "Lumina", exact: true }).click();
    await expect(page).toHaveURL(/\/work\/fixture-workspace$/);
    await expect(page.getByRole("heading", { level: 1, name: "Lumina" })).toBeVisible();
    await expect(shell).toHaveAttribute("data-motion-test", "retained");
    if (native) await expect(page.locator("html")).toHaveAttribute("data-native-work-transition", "true");
    await page.goBack();
    await expect(page).toHaveURL(/\/work$/);
    await expect(page.getByRole("link", { name: "Lumina", exact: true })).toBeVisible();
    await expect(shell).toHaveAttribute("data-motion-test", "retained");
  });

  test("gallery navigation and Escape can interrupt an opening transition", async ({ page }) => {
    await page.goto("/work/fixture-workspace");
    const opener = page.getByRole("button", { name: "View image: Fixture workspace overview", exact: true });
    await opener.focus();
    await page.keyboard.press("Enter");
    const dialog = page.locator("dialog[open]");
    await expect(dialog).toHaveCount(1);
    const before = await dialog.evaluate(element => (element as HTMLElement).offsetHeight);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByRole("img", { name: "Fixture deliverable view" })).toBeVisible();
    const after = await dialog.evaluate(element => (element as HTMLElement).offsetHeight);
    expect(Math.abs(before - after)).toBeLessThanOrEqual(2);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
    // Mimic a lazy-media/page-height shift that leaves the focused opener offscreen.
    await opener.evaluate(element => { element.focus({ preventScroll: true }); window.scrollTo(0, 0); });
    await page.keyboard.press("Enter");
    await expect(dialog.getByRole("img", { name: "Fixture workspace overview" })).toBeVisible();
    const geometry = await dialog.evaluate(element => {
      const read = () => ({
        rows: getComputedStyle(element).gridTemplateRows,
        stage: (element.querySelector("[data-swipe]") as HTMLElement).offsetHeight,
        height: (element as HTMLElement).offsetHeight,
      });
      const before = read();
      (element as HTMLDialogElement).close();
      const trigger = document.querySelector('[aria-label="View image: Fixture workspace overview"]');
      const rect = trigger?.getBoundingClientRect();
      const point = rect ? document.elementFromPoint(
        Math.min(innerWidth - 1, Math.max(0, rect.left + rect.width / 2)),
        Math.min(innerHeight - 1, Math.max(0, rect.top + rect.height / 2)),
      ) : null;
      return { before, after: read(), pointer: getComputedStyle(element).pointerEvents, open: (element as HTMLDialogElement).open, hit: trigger?.contains(point) ?? false };
    });
    expect(geometry.open).toBe(false);
    expect(geometry.after.rows).toBe(geometry.before.rows);
    expect(geometry.after.stage).toBe(geometry.before.stage);
    expect(geometry.after.height).toBe(geometry.before.height);
    expect(geometry.pointer).toBe("none");
    expect(geometry.hit).toBe(true);
    await expect(opener).toBeFocused();
    await expect(dialog).toHaveCount(0);
    // Retained closing snapshots cannot intercept a new press.
    await opener.click();
    await expect(dialog).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("@mobile gallery swipe changes images without swallowing vertical gestures or reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/work/fixture-workspace");
    const opener = page.getByRole("button", { name: "View image: Fixture workspace overview", exact: true });
    await opener.click();
    const dialog = page.locator("dialog[open]");
    const surface = dialog.locator("[data-swipe]");
    await expect(surface).toBeVisible();
    await surface.dispatchEvent("pointerdown", { pointerType: "touch", pointerId: 3, clientX: 220, clientY: 100 });
    await surface.dispatchEvent("pointerup", { pointerType: "touch", pointerId: 3, clientX: 215, clientY: 190 });
    await expect(dialog.getByRole("img", { name: "Fixture workspace overview" })).toBeVisible();
    await surface.dispatchEvent("pointerdown", { pointerType: "touch", pointerId: 4, clientX: 220, clientY: 100 });
    await surface.dispatchEvent("pointerup", { pointerType: "touch", pointerId: 4, clientX: 100, clientY: 105 });
    await expect(dialog.getByRole("img", { name: "Fixture deliverable view" })).toBeVisible();
    expect(await dialog.evaluate(element => getComputedStyle(element).transitionDuration.split(",").every(value => parseFloat(value) <= .001))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
  });

  test("public story copy is readable without JavaScript", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce" });
    const page = await context.newPage();
    try {
      await page.goto(new URL("/work/fixture-workspace", baseURL).toString());
      await expect(page.getByRole("heading", { level: 1, name: "Lumina" })).toBeVisible();
      await expect(page.getByText("An introduction before the authored sections.", { exact: true })).toBeVisible();
      const hidden = await page.getByRole("heading", { level: 1 }).evaluate(element => {
        for (let node: Element | null = element; node; node = node.parentElement) {
          if (getComputedStyle(node).opacity === "0") return true;
        }
        return false;
      });
      expect(hidden).toBe(false);
    } finally { await context.close(); }
  });
});
