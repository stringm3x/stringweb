import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const RUTA = "/tu-negocio/distribuidoras";

for (const width of [375, 1440]) {
  test.describe(`distribuidoras a ${width} px`, () => {
    test.use({ viewport: { width, height: 900 }, isMobile: width === 375, hasTouch: width === 375 });

    test("prepara, revisa y aprueba las partidas con teclado", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const solicitudes = [];
      page.on("request", (request) => {
        if (request.resourceType() === "media" || !["GET", "HEAD", "OPTIONS"].includes(request.method())) solicitudes.push(request.url());
      });

      const respuesta = await page.goto(RUTA);
      expect(respuesta.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cotizaciones con responsable y seguimiento.");
      await expect(page.locator('header img[src="/arte/giros/distribuidoras.svg"]')).toBeVisible();
      await expect(page.getByRole("link", { name: "Tu negocio · Empresas" })).toHaveAttribute("href", "/tu-negocio/empresas");

      await page.getByRole("link", { name: "Ver el recorrido de una cotización" }).press("Enter");
      await expect(page).toHaveURL(/#recorrido$/);
      const recorrido = page.getByRole("region", { name: "De la solicitud a la revisión de partidas." });
      const estado = recorrido.getByRole("status");
      const paso = recorrido.locator("[aria-current=step]");
      const preparar = recorrido.getByRole("button", { name: "Preparar borrador" });
      const turnar = recorrido.getByRole("button", { name: "Pasar a revisión" });
      const aprobar = recorrido.getByRole("button", { name: "Aprobar cotización" });
      const reiniciar = recorrido.getByRole("button", { name: "Reiniciar recorrido" });
      const cinta = recorrido.getByRole("checkbox", { name: "Revisé cinta de empaque" });
      const etiquetas = recorrido.getByRole("checkbox", { name: "Revisé etiquetas para cajas" });
      const tabla = recorrido.getByRole("table", { name: "Partidas de la cotización" });

      await expect(recorrido.getByText("Demostración simulada · Datos ficticios")).toBeVisible();
      await expect(recorrido.getByText(/no envía la cotización ni reserva existencias/i)).toBeVisible();
      await expect(estado).toContainText("Solicitud recibida");
      await expect(paso).toContainText("Solicitud");
      await expect(tabla.getByRole("columnheader", { name: "Disponible" })).toHaveCount(0);

      await preparar.focus();
      expect(await preparar.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
      await page.keyboard.press("Space");
      await expect(estado).toContainText("Cotización en borrador");
      await expect(paso).toContainText("Preparación");
      await expect(turnar).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(estado).toContainText("En revisión");
      await expect(estado).toContainText("Responsable comercial");
      await expect(paso).toContainText("Revisión");
      await expect(cinta).toBeFocused();
      await expect(aprobar).toBeDisabled();
      await expect(tabla.getByRole("row").filter({ hasText: "Cinta de empaque" }).getByRole("cell")).toHaveText(["12 cajas", "20 cajas"]);
      await expect(tabla.getByRole("row").filter({ hasText: "Etiquetas para cajas" }).getByRole("cell")).toHaveText(["6 paquetes", "10 paquetes"]);

      await page.keyboard.press("Space");
      await expect(cinta).toBeChecked();
      await expect(aprobar).toBeDisabled();
      await page.keyboard.press("Tab");
      await expect(etiquetas).toBeFocused();
      await page.keyboard.press("Space");
      await expect(aprobar).toBeEnabled();
      await page.keyboard.press("Space");
      await expect(aprobar).toBeDisabled();

      // Reiniciar desde la revisión también devuelve el foco aunque aprobar esté deshabilitado.
      await page.keyboard.press("Tab");
      await expect(reiniciar).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(preparar).toBeFocused();
      await expect(estado).toContainText("Solicitud recibida");

      await page.keyboard.press("Enter");
      await page.keyboard.press("Enter");
      await expect(cinta).toBeFocused();
      await expect(cinta).not.toBeChecked();
      await expect(etiquetas).not.toBeChecked();
      const axe = () => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect((await axe()).violations.map(({ id }) => id)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect(await recorrido.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(width);

      await page.keyboard.press("Space");
      await page.keyboard.press("Tab");
      await page.keyboard.press("Space");
      await page.keyboard.press("Tab");
      await expect(aprobar).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(estado).toContainText("Cotización de ejemplo aprobada");
      await expect(estado).toContainText("La aprobación quedó registrada en la demo");
      await expect(paso).toContainText("Seguimiento");
      await expect(tabla.getByRole("row")).toHaveCount(3);
      await expect(aprobar).toHaveCount(0);
      expect((await axe()).violations.map(({ id }) => id)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      await expect(reiniciar).toBeFocused();
      await page.keyboard.press("Space");
      await expect(estado).toContainText("Solicitud recibida");
      await expect(preparar).toBeFocused();
      await expect(page.locator("video, iframe")).toHaveCount(0);
      expect(solicitudes).toEqual([]);
    });
  });
}

test("conserva niveles, precios, diagnóstico, contacto y metadatos de la ruta", async ({ page, request }) => {
  await page.goto(RUTA);
  const escalera = page.getByRole("region", { name: "Tu escalera" });
  const niveles = [
    ["Responde", "responde", "$9,500"],
    ["Organiza", "organiza", "$21,000"],
    ["Automatiza", "automatiza", "$32,500"],
    ["Controla", "controla", "$46,500"],
    ["Empresa", "empresa", "se cotiza"],
  ];
  await expect(escalera.getByRole("listitem")).toHaveCount(niveles.length);
  for (const [nombre, slug, precio] of niveles) {
    const enlace = page.getByRole("link", { name: nombre, exact: true });
    await expect(escalera.getByRole("link", { name: nombre, exact: true })).toHaveAttribute("href", `/sistemas/${slug}`);
    const fila = escalera.getByRole("listitem").filter({ has: enlace });
    await expect(fila).toContainText(precio);
    if (slug !== "empresa") await expect(fila).toContainText("IVA incluido");
  }
  await expect(page.locator("#recorrido").getByRole("link", { name: "Solicitar diagnóstico gratuito" }))
    .toHaveAttribute("href", "/diagnostico");
  const cierre = page.getByRole("region", { name: "Revisemos cómo trabaja tu distribuidora." });
  await expect(cierre).toContainText("llamada gratuita de 20 a 30 minutos");
  await expect(cierre.getByRole("link", { name: "Escríbenos por WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\//);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.stringwebs.com${RUTA}`);
  const imagen = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(new URL(imagen).pathname).toMatch(/^\/tu-negocio\/distribuidoras\/opengraph-image/);
  expect((await request.get(new URL(imagen).pathname)).status()).toBe(200);

  await cierre.getByRole("link", { name: "Solicitar diagnóstico" }).click();
  await expect(page).toHaveURL(/\/diagnostico$/);
  await expect(page.getByRole("heading", { name: "Cuéntanos qué necesita tu negocio." })).toBeVisible();
});
