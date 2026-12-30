import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const RUTA = "/tu-negocio/escuelas";
const FLUJO = [
  ["Por registrar", "Por asignar", "Registrar solicitud"],
  ["Registrada", "Recepción", "Asignar y dar seguimiento"],
  ["En seguimiento", "Coordinación", "Confirmar inscripción"],
  ["Inscripción simulada confirmada", "Coordinación", "Reiniciar recorrido"],
];

for (const width of [375, 1440]) {
  test.describe(`escuelas a ${width} px`, () => {
    test.use({ viewport: { width, height: 900 }, isMobile: width === 375, hasTouch: width === 375 });

    test("recorre y reinicia la inscripción con teclado, sin desbordamientos", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const solicitudes = [];
      page.on("request", (request) => {
        if (request.resourceType() === "media" || !["GET", "HEAD", "OPTIONS"].includes(request.method())) solicitudes.push(request.url());
      });
      const respuesta = await page.goto(RUTA);
      expect(respuesta.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cada solicitud de informes, con un responsable.");
      await expect(page.locator('header img[src="/arte/giros/escuelas.svg"]')).toBeVisible();

      const enlace = page.getByRole("link", { name: "Ver el recorrido de una solicitud" });
      await enlace.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/#recorrido$/);

      const recorrido = page.getByRole("region", { name: "De pedir informes a inscribirse." });
      await expect(recorrido.getByText("Demostración simulada · Datos ficticios")).toBeVisible();
      await expect(recorrido.getByText(/no se envían avisos.*pagos reales/i)).toBeVisible();
      await expect(recorrido.locator("[aria-current=step]")).toHaveText(/Pide informes/);
      const estado = recorrido.getByRole("status");
      for (const [etapa, responsable, accion] of FLUJO) {
        await expect(estado).toContainText(etapa);
        await expect(estado).toContainText(responsable);
        const boton = recorrido.getByRole("button", { name: accion, exact: true });
        await boton.focus();
        expect(await boton.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
        await page.keyboard.press("Space");
      }
      await expect(estado).toContainText("Por registrar");
      await expect(recorrido.getByRole("button", { name: "Registrar solicitud" })).toBeFocused();

      await page.keyboard.press("Enter");
      await recorrido.getByRole("button", { name: "Reiniciar recorrido" }).press("Enter");
      await expect(recorrido.getByRole("button", { name: "Registrar solicitud" })).toBeFocused();
      await expect(estado).toContainText("Por registrar");

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect(await recorrido.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(width);
      expect(solicitudes).toEqual([]);
      await expect(page.locator("video, iframe")).toHaveCount(0);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(violations.map(({ id }) => id)).toEqual([]);
    });
  });
}

test("ofrece los niveles y las vías de contacto vigentes", async ({ page, request }) => {
  await page.goto(RUTA);
  const escalera = page.getByRole("region", { name: "Tu escalera" });
  const precios = [
    ["Responde", "responde", "$9,500"],
    ["Organiza", "organiza", "$21,000"],
    ["Automatiza", "automatiza", "$32,500"],
    ["Controla", "controla", "$46,500"],
    ["Empresa", "empresa", "se cotiza"],
  ];
  await expect(escalera.getByRole("listitem")).toHaveCount(precios.length);
  for (const [nivel, slug, precio] of precios) {
    const enlace = escalera.getByRole("link", { name: nivel, exact: true });
    await expect(enlace).toHaveAttribute("href", `/sistemas/${slug}`);
    const fila = escalera.getByRole("listitem").filter({
      has: page.getByRole("link", { name: nivel, exact: true }),
    });
    await expect(fila).toContainText(precio);
    if (slug !== "empresa") await expect(fila).toContainText("IVA incluido");
  }
  await expect(page.locator("#recorrido").getByRole("link", { name: "Solicitar diagnóstico gratuito" }))
    .toHaveAttribute("href", "/diagnostico");
  const cierre = page.getByRole("region", { name: "Revisemos cómo trabaja tu academia." });
  await expect(cierre).toContainText("llamada gratuita de 20 a 30 minutos");
  await expect(cierre.getByRole("link", { name: "Escríbenos por WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\//);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.stringwebs.com${RUTA}`);
  const imagen = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(new URL(imagen).pathname).toMatch(/^\/tu-negocio\/escuelas\/opengraph-image/);
  expect((await request.get(new URL(imagen).pathname)).status()).toBe(200);
  await cierre.getByRole("link", { name: "Solicitar diagnóstico" }).click();
  await expect(page).toHaveURL(/\/diagnostico$/);
  await expect(page.getByRole("heading", { name: "Cuéntanos qué necesita tu negocio." })).toBeVisible();
});
