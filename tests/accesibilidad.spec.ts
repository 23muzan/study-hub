import { test, expect } from "@playwright/test";

const axeSource = require("fs").readFileSync(
  require.resolve("axe-core/axe.min.js"),
  "utf8"
);

test.describe("Auditoría de accesibilidad StudyHub", () => {
  const escenarios = [
    { nombre: "desktop-light", viewport: { width: 1440, height: 900 }, tema: "light", ruta: "/" },
    { nombre: "desktop-dark", viewport: { width: 1440, height: 900 }, tema: "dark", ruta: "/" },
    { nombre: "iphone-light", viewport: { width: 390, height: 844 }, tema: "light", ruta: "/" },
    { nombre: "iphone-dark", viewport: { width: 390, height: 844 }, tema: "dark", ruta: "/" },
    { nombre: "login-light", viewport: { width: 1440, height: 900 }, tema: "light", ruta: "/login" },
    { nombre: "login-dark", viewport: { width: 1440, height: 900 }, tema: "dark", ruta: "/login" },
    { nombre: "register-light", viewport: { width: 1440, height: 900 }, tema: "light", ruta: "/register" },
    { nombre: "register-dark", viewport: { width: 1440, height: 900 }, tema: "dark", ruta: "/register" },
  ];

  for (const esc of escenarios) {
    test(`accesibilidad ${esc.nombre}`, async ({ page }) => {
      await page.setViewportSize(esc.viewport);

      if (esc.tema === "dark") {
        await page.evaluate(() => {
          document.documentElement.classList.add("dark");
        });
      }

      await page.goto("http://localhost:3000" + esc.ruta, {
        waitUntil: "networkidle",
      });

      // Esperar a que Next.js hidrate los elementos clave antes de auditar.
      // No esperamos html[lang]: Next.js lo inyecta en la hidratación del cliente.
      await page.waitForSelector("main", { state: "attached" });
      await page.waitForSelector("h1", { state: "attached" });
      await page.waitForTimeout(500);

      await page.addScriptTag({ content: axeSource });

      const results = await page.evaluate(() => {
        return (window as any).axe.run();
      });

      const violaciones = results.violations || [];
      console.log(`\n=== ${esc.nombre} ===`);
      console.log(`Violaciones: ${violaciones.length}`);
      for (const v of violaciones) {
        console.log(`  - ${v.id}: ${v.description} (${v.nodes.length} nodos)`);
        for (const n of (v.nodes || []).slice(0, 3)) {
          console.log(`      selector: ${n.target?.join(", ")}`);
        }
      }

      const nodosAfectados = violaciones.reduce(
        (acc: number, v: any) => acc + (v.nodes || []).length,
        0
      );

      expect(nodosAfectados).toBe(0);
    });
  }
});
