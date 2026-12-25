import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const output = path.resolve("baseline-visual");
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
    for (const route of ["/", "/work", "/work/fixture-reader", "/about", "/resume"]) {
      const response = await page.goto("http://127.0.0.1:3000" + route, { waitUntil: "domcontentloaded" });
      if (!response || response.status() !== 200) throw new Error(`Baseline route ${route}: ${response?.status()}`);
      await page.locator("h1").waitFor({ state: "visible" });
      // Give the original in-view editorial motion a normal scroll opportunity.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 500) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
        await page.waitForTimeout(450);
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      const name = route.replaceAll("/", "_") || "home";
      await page.screenshot({ path: path.join(output, `${width}${name}.png`), fullPage: true, animations: "disabled" });
    }
    await page.close();
  }
} finally {
  await browser.close();
}
