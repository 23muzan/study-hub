import { test, expect } from "@playwright/test";

test.describe("Auditoría visual StudyHub", () => {
  const resoluciones = [
    { nombre: "desktop", viewport: { width: 1440, height: 900 } },
    { nombre: "iphone", viewport: { width: 390, height: 844 } },
  ];

  for (const res of resoluciones) {
    test(`captura ${res.nombre} ${res.viewport.width}x${res.viewport.height}`, async ({ page }) => {
      await page.setViewportSize(res.viewport);
      await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
      await page.waitForTimeout(1000);

      // Captura completa de la página
      await page.screenshot({
        path: `tests/capturas/studyhub-${res.nombre}.png`,
        fullPage: true,
      });

      // Verificar que el hero título esté visible
      await expect(page.locator("h1")).toBeVisible();

      // Verificar que no haya scroll horizontal en móvil
      if (res.nombre === "iphone") {
        const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
        const viewportWidth = res.viewport.width;
        expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 2);
      }
    });
  }
});
