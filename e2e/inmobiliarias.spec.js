import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const RUTA = "/tu-negocio/inmobiliarias";
const MEDICION_DEV = "https://va.vercel-scripts.com/v1/speed-insights/script.debug.js";

for (const width of [375, 1440]) {
  test.describe(`inmobiliarias a ${width} px`, () => {
    test.use({ viewport: { width, height: 900 }, isMobile: width === 375, hasTouch: width === 375 });

    test("registra, asigna, agenda, atiende y reinicia con teclado, sin acciones externas", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      // El layout carga este script de medición en desarrollo, independientemente de la demo.
      await page.route(MEDICION_DEV, (ruta) => ruta.abort());
      const respuesta = await page.goto(RUTA);
      expect(respuesta.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cada prospecto, cada propiedad, cada cita.");
      await expect(page.locator('header img[src="/arte/giros/inmobiliarias.svg"]')).toBeVisible();
      await expect(page.getByRole("link", { name: "Tu negocio · Empresas" })).toHaveAttribute("href", "/tu-negocio/empresas");

      const externas = [];
      const origen = new URL(page.url()).origin;
      page.on("request", (request) => {
        if (request.url() === MEDICION_DEV && request.method() === "GET" && request.resourceType() === "script") return;
        if (new URL(request.url()).origin !== origen || !["GET", "HEAD", "OPTIONS"].includes(request.method()) ||
            request.resourceType() === "media") externas.push(request.url());
      });
      const enlace = page.getByRole("link", { name: "Ver el recorrido de una visita" });
      await enlace.press("Enter");
      await expect(page).toHaveURL(/#recorrido$/);
      const demo = page.getByRole("region", { name: "De la solicitud al seguimiento." });
      await expect(demo).toBeInViewport();
      await expect(demo.getByText("Demostración simulada · Datos ficticios")).toBeVisible();
      await expect(demo.getByText(/no se consulta disponibilidad real ni se contacta a nadie/i)).toBeVisible();

      const status = demo.getByRole("status");
      const etapa = demo.locator("[aria-current=step]");
      const prospecto = demo.getByLabel("Prospecto ficticio");
      const inmueble = demo.getByLabel("Inmueble de interés");
      const asesor = demo.getByLabel("Asesor de ejemplo");
      const horario = demo.getByLabel("Horario de ejemplo");
      const registrar = demo.getByRole("button", { name: "Registrar solicitud" });
      const asignar = demo.getByRole("button", { name: "Asignar asesor" });
      const programar = demo.getByRole("button", { name: "Programar visita simulada" });
      const atender = demo.getByRole("button", { name: "Registrar atención simulada" });
      const reiniciar = demo.getByRole("button", { name: "Reiniciar demostración" });

      async function revisarPagina() {
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        expect(await demo.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(width);
      }

      await expect(status).toHaveText("Por registrar");
      await expect(etapa).toHaveText("Solicitud");
      await page.keyboard.press("Tab");
      await expect(prospecto).toBeFocused();
      await registrar.press("Enter");
      await expect(prospecto).toBeFocused();
      await expect(inmueble).toHaveAttribute("aria-invalid", "true");
      await expect(prospecto).toHaveAccessibleDescription("Selecciona una opción para continuar.");
      await revisarPagina();

      await prospecto.press("a");
      await expect(prospecto).toHaveValue("ana");
      await page.keyboard.press("Tab");
      await expect(inmueble).toBeFocused();
      const movil = width === 375;
      await inmueble.selectOption(movil ? "lote-12" : "depto-204");
      await page.keyboard.press("Tab");
      await expect(registrar).toBeFocused();
      expect(await registrar.evaluate((el) => getComputedStyle(el).outlineWidth)).toBe("2px");
      await page.keyboard.press("Enter");

      await expect(status).toHaveText("Pendiente de asignación");
      await expect(etapa).toHaveText("Asignación");
      await expect(asesor).toBeFocused();
      await expect(demo.getByText(movil ? "Terreno en la primera etapa" : "Departamento muestra, torre A")).toBeVisible();
      await expect(demo.getByText(movil ? "Paseo del Olmo" : "Patio de Fresnos", { exact: true })).toBeVisible();
      await asesor.selectOption(movil ? "elena" : "marco");
      await page.keyboard.press("Tab");
      await expect(asignar).toBeFocused();
      await page.keyboard.press("Space");

      await expect(status).toHaveText("Pendiente de programar visita");
      await expect(etapa).toHaveText("Visita");
      await expect(horario).toBeFocused();
      await expect(demo.getByText(movil ? "Elena" : "Marco", { exact: true })).toBeVisible();
      await horario.selectOption(movil ? "martes" : "jueves");
      await page.keyboard.press("Tab");
      await expect(programar).toBeFocused();
      await page.keyboard.press("Enter");

      await expect(status).toHaveText("Seguimiento pendiente");
      await expect(etapa).toHaveText("Seguimiento");
      await expect(demo.getByText(movil ? "Martes de ejemplo · 10:00 h" : "Jueves de ejemplo · 16:00 h")).toBeVisible();
      await expect(atender).toBeFocused();
      await revisarPagina();
      await atender.press("Space");

      await expect(status).toHaveText("Seguimiento atendido");
      await expect(demo.getByText(/la atención quedó registrada solo en esta demostración/i)).toBeVisible();
      await expect(reiniciar).toBeFocused();
      await revisarPagina();
      await page.keyboard.press("Enter");

      await expect(status).toHaveText("Por registrar");
      await expect(prospecto).toBeFocused();
      await expect(prospecto).toHaveValue("");
      await expect(inmueble).toHaveValue("");
      await expect(demo.getByText("Ficha de ejemplo")).toHaveCount(0);
      await expect(demo.locator("video, iframe, a[href*='wa.me']")).toHaveCount(0);
      const duraciones = await demo.evaluate((el) => {
        const duracionQuieto = parseFloat(getComputedStyle(el).getPropertyValue("--dur-quieto"));
        return el.getAnimations({ subtree: true })
          .filter(({ playState }) => playState === "running")
          .map(({ effect }) => effect.getComputedTiming().activeDuration)
          .filter((duracion) => duracion > duracionQuieto);
      });
      expect(duraciones).toEqual([]);
      expect(externas).toEqual([]);
    });
  });
}

test("conserva las cinco ofertas y las vías de diagnóstico bajo su alcance", async ({ page, request }) => {
  await page.goto(RUTA);
  const escalera = page.getByRole("region", { name: "Tu escalera" });
  const niveles = [
    ["Responde", "responde", "desde $9,500"],
    ["Organiza", "organiza", "desde $21,000"],
    ["Automatiza", "automatiza", "desde $32,500"],
    ["Controla", "controla", "desde $46,500"],
    ["Empresa", "empresa", "se cotiza"],
  ];
  await expect(escalera.getByRole("listitem")).toHaveCount(5);
  for (const [nombre, slug, precio] of niveles) {
    const enlace = escalera.getByRole("link", { name: nombre, exact: true });
    await expect(enlace).toHaveAttribute("href", `/sistemas/${slug}`);
    const fila = escalera.getByRole("listitem").filter({ has: page.getByRole("link", { name: nombre, exact: true }) });
    await expect(fila).toContainText(precio);
    if (slug !== "empresa") await expect(fila).toContainText("IVA incluido");
  }
  const responde = escalera.getByRole("listitem").first();
  await expect(responde).toContainText("un formulario de interés y una primera respuesta");
  await expect(responde).not.toContainText(/agenda|recordatorios|asignación/i);
  const cierre = page.getByRole("region", { name: "Revisemos cómo trabaja tu inmobiliaria." });
  await expect(cierre).toContainText("llamada gratuita de 20 a 30 minutos");
  await expect(cierre.getByRole("link", { name: "Escríbenos por WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\//);
  await expect(page.locator("#recorrido").getByRole("link", { name: "Solicitar diagnóstico gratuito" }))
    .toHaveAttribute("href", "/diagnostico");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.stringwebs.com${RUTA}`);
  const imagen = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(new URL(imagen).pathname).toMatch(/^\/tu-negocio\/inmobiliarias\/opengraph-image/);
  expect((await request.get(new URL(imagen).pathname)).status()).toBe(200);
  await cierre.getByRole("link", { name: "Solicitar diagnóstico" }).click();
  await expect(page).toHaveURL(/\/diagnostico$/);
});

test("actualiza solo las tres tarjetas con demostración en Tu negocio", async ({ page }) => {
  await page.goto("/tu-negocio");
  const tarjetas = [
    ["Distribuidoras y mayoristas", "distribuidoras"],
    ["Escuelas y academias", "escuelas"],
    ["Inmobiliarias", "inmobiliarias"],
  ];
  await expect(page.getByRole("link", { name: /Soluciones según tu operación/i })).toHaveCount(3);
  for (const [nombre, slug] of tarjetas) {
    const tarjeta = page.getByRole("link", { name: new RegExp(nombre, "i") });
    await expect(tarjeta).toHaveAttribute("href", `/tu-negocio/${slug}`);
    await expect(tarjeta).toHaveText(/Soluciones según tu operación/i);
    await expect(tarjeta).not.toContainText("$");
  }
  await expect(page.getByRole("link", { name: /Hoteles.*DESDE \$46,500/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Cadenas y franquicias.*SE COTIZA/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Barberías y estéticas.*DESDE \$9,500/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Gimnasios.*CONOCE BOAZ/ })).toBeVisible();
});
