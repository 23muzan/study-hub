import { test, expect } from "@playwright/test";

test.describe("Auditoría visual StudyHub", () => {
  const escenarios = [
    { nombre: "desktop", viewport: { width: 1440, height: 900 }, tema: "light" },
    { nombre: "desktop-dark", viewport: { width: 1440, height: 900 }, tema: "dark" },
    { nombre: "iphone", viewport: { width: 390, height: 844 }, tema: "light" },
    { nombre: "iphone-dark", viewport: { width: 390, height: 844 }, tema: "dark" },
  ];

  for (const esc of escenarios) {
    test(`captura ${esc.nombre} ${esc.viewport.width}x${esc.viewport.height} ${esc.tema}`, async ({ page }) => {
      await page.setViewportSize(esc.viewport);

      if (esc.tema === "dark") {
        await page.evaluate(() => {
          document.documentElement.classList.add("dark");
        });
      }

      await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
      await page.waitForTimeout(1000);

      await page.screenshot({
        path: `tests/capturas/studyhub-${esc.nombre}.png`,
        fullPage: true,
      });

      await expect(page.locator("h1")).toBeVisible();

      if (esc.nombre.startsWith("iphone")) {
        const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
        expect(bodyWidth).toBeLessThanOrEqual(esc.viewport.width + 2);
      }
    });
  }
});
