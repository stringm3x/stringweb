import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const RUTA = "/#ejemplo";
const asistente = (page) => page.getByRole("region", { name: "Asistente de operación" });

test("consulta valores completos del panel y rechaza una solicitud inexistente", async ({ page }) => {
  await page.goto(RUTA);
  const panel = asistente(page);
  const consultar = panel.getByRole("button", { name: "Buscar solicitud" });
  await consultar.focus();
  await page.keyboard.press("Enter");
  await expect(consultar).toHaveAttribute("aria-pressed", "true");
  expect(await consultar.evaluate((el) => getComputedStyle(el).outlineWidth)).toBe("2px");

  const campo = panel.getByLabel("Identificador");
  await campo.fill("SOL-99");
  await campo.press("Enter");
  await expect(panel.locator("#consulta-valor-error")).toBeVisible();
  await expect(campo).toHaveAccessibleDescription(/No hay solicitudes que coincidan/);
  await expect(campo).toHaveAttribute("aria-invalid", "true");

  await campo.fill("SOL-02");
  await campo.press("Enter");
  const resultados = panel.getByRole("list", { name: "Resultados de consulta" });
  await expect(resultados.getByRole("listitem")).toHaveCount(1);
  await expect(resultados).toContainText("Agendar visita al departamento muestra");
  await expect(resultados).toContainText("Patio Norte");
  await expect(resultados).toContainText("Pendiente de respuesta");
  await expect(resultados).toContainText("Ana");
  await expect(resultados).not.toContainText("Loma Clara");
});

test("edita, aprueba una vez por solicitud, cancela y reinicia", async ({ page }) => {
  await page.goto(RUTA);
  const escrituras = [];
  page.on("request", (solicitud) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(solicitud.method())) escrituras.push(solicitud.url());
  });
  const panel = asistente(page);
  const seguimiento = panel.getByRole("button", { name: "Preparar seguimiento" });
  const solicitud = panel.getByLabel("Solicitud para el borrador");
  const crear = panel.getByRole("button", { name: "Crear borrador" });
  const aprobar = panel.getByRole("button", { name: "Aprobar borrador" });

  await seguimiento.focus();
  await seguimiento.press("Enter");
  await expect(crear).toBeDisabled();
  await solicitud.selectOption("SOL-01");
  await crear.press("Enter");
  const borrador = panel.getByLabel("Borrador para Loma Clara");
  await expect(borrador).toBeFocused();
  await expect(borrador).toHaveValue(/lote 42.*Loma Clara/);
  await borrador.fill(" ");
  await expect(aprobar).toBeDisabled();
  await borrador.fill("¿Podemos confirmar la disponibilidad del lote 42?");
  await aprobar.evaluate((boton) => {
    boton.click();
    boton.click();
  });
  await expect(seguimiento).toBeFocused();
  await expect(panel.getByRole("status").filter({ hasText: "Aprobación registrada para Loma Clara." })).toBeVisible();
  await expect(solicitud.getByRole("option", { name: "SOL-01 · Loma Clara · Borrador aprobado" })).toBeDisabled();
  await expect(aprobar).toHaveCount(0);
  await expect(panel.locator("summary")).toHaveCount(1);
  await panel.locator("summary").press("Enter");
  await expect(panel.getByText("¿Podemos confirmar la disponibilidad del lote 42?")).toBeVisible();
  await expect(page.locator("#ejemplo").getByText("Por asignar", { exact: true }).filter({ visible: true })).toBeVisible();

  await solicitud.selectOption("SOL-02");
  await crear.click();
  await expect(panel.getByLabel("Borrador para Patio Norte")).toBeFocused();
  await panel.getByRole("button", { name: "Cancelar borrador" }).press("Enter");
  await expect(seguimiento).toBeFocused();
  await expect(panel.getByRole("status").filter({ hasText: "Borrador descartado." })).toBeVisible();
  await expect(panel.locator("summary")).toHaveCount(1);
  await expect(solicitud.getByRole("option", { name: "SOL-02 · Patio Norte" })).toBeEnabled();

  await solicitud.selectOption("SOL-03");
  await crear.press("Enter");
  await panel.getByRole("button", { name: "Reiniciar demostración" }).press("Enter");
  await expect(panel.getByRole("status").filter({ hasText: "Demostración reiniciada." })).toBeVisible();
  await expect(panel.getByText("2 solicitudes requieren atención.")).toBeVisible();
  await expect(panel.locator("summary")).toHaveCount(0);
  await seguimiento.press("Enter");
  await expect(panel.getByRole("textbox")).toHaveCount(0);
  await expect(solicitud).toHaveValue("");
  await expect(solicitud.getByRole("option", { name: "SOL-01 · Loma Clara" })).toBeEnabled();
  expect(escrituras).toEqual([]);
});

for (const width of [375, 1440]) {
  test.describe(`${width} px`, () => {
    test.use({ isMobile: width === 375, hasTouch: width === 375, viewport: { width, height: 900 } });
    test(`panel, pendientes y editor accesibles a ${width} px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const enlace = page.getByRole("link", { name: "Ver un ejemplo" });
      await expect(enlace).toHaveAttribute("href", "#ejemplo");
      await enlace.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/#ejemplo$/);
      const ejemplo = page.locator("#ejemplo");
      await expect(ejemplo).toBeInViewport();
      const panel = asistente(page);
      await expect(ejemplo.getByText("Demostración simulada · Datos ficticios")).toBeVisible();
      await expect(panel).toHaveAccessibleDescription(/reglas predefinidas.*sin modelos de IA y sin acciones reales/i);
      const porRevisar = ejemplo.locator("[data-revisar]:visible");
      const fondoInicial = await porRevisar.first().evaluate((el) => getComputedStyle(el).backgroundColor);

      const organizar = panel.getByRole("button", { name: "Pendientes" });
      await panel.getByRole("button", { name: "Buscar solicitud" }).focus();
      await page.keyboard.press("Tab");
      await expect(organizar).toBeFocused();
      await page.keyboard.press("Space");
      const lista = panel.getByRole("list", { name: "Solicitudes que requieren atención" });
      const cantidad = await porRevisar.count();
      expect(cantidad).toBe(2);
      await expect(panel.getByText(`${cantidad} solicitudes requieren atención.`)).toBeVisible();
      await expect(lista.getByRole("listitem")).toHaveCount(cantidad);
      await expect(porRevisar.first()).not.toHaveCSS("background-color", fondoInicial);
      await expect(lista).toContainText("Loma Clara");
      await expect(lista).toContainText("Falta asignar responsable");
      await expect(lista).toContainText("Patio Norte");
      await expect(lista).not.toContainText("Arboleda Sur");
      const arboleda = ejemplo.getByText("Arboleda Sur", { exact: true }).filter({ visible: true });
      await expect(arboleda).toBeVisible();

      const tabla = await arboleda.boundingBox();
      const caja = await panel.boundingBox();
      if (width === 1440) expect(caja.x).toBeGreaterThan(tabla.x + tabla.width);
      else expect(caja.y).toBeGreaterThan(tabla.y + tabla.height);

      await page.keyboard.press("Tab");
      const seguimiento = panel.getByRole("button", { name: "Preparar seguimiento" });
      await expect(seguimiento).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(porRevisar.first()).toHaveCSS("background-color", fondoInicial);
      const solicitud = panel.getByLabel("Solicitud para el borrador");
      await expect(solicitud).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(solicitud).toBeFocused();
      await solicitud.selectOption("SOL-01");
      await page.keyboard.press("Tab");
      await expect(panel.getByRole("button", { name: "Crear borrador" })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(panel.getByLabel("Borrador para Loma Clara")).toBeFocused();
      expect(await ejemplo.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

      const revisarAccesibilidad = async () => {
        const { violations } = await new AxeBuilder({ page }).include("#ejemplo")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
      };
      await revisarAccesibilidad();
      await panel.getByRole("button", { name: "Aprobar borrador" }).press("Enter");
      await expect(panel.getByRole("heading", { name: "Aprobaciones de la demo" })).toBeVisible();
      await revisarAccesibilidad();
      expect(await panel.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
    });
  });
}
