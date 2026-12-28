import { test, expect } from "@playwright/test";
import { BOAZ, BOAZ_ESCALA, BOAZ_FUNDADOR, CONTINUIDAD, CONTINUIDAD_DESDE, DESDE } from "../app/lib/precios.js";

// Condiciones públicas para sistemas a la medida, 28 de diciembre de 2026.
const PAGO_ALTERNATIVAS =
  "Puedes hacer un pago único al inicio. Los meses con tarjeta están sujetos a la modalidad y a las condiciones verificadas.";
const PREGUNTA_PAGO =
  `En Responde y Organiza pagas 50 % al empezar y 50 % al entregar. En Automatiza y Controla, pagas en tres partes de 40 %, 30 % y 30 %. En Empresa, pagas por hitos según tu propuesta. ${PAGO_ALTERNATIVAS}`;
const PREGUNTA_DESCUENTO = "No descontamos. Si necesitas ajustar la inversión, revisamos el alcance.";
const MEJORA = CONTINUIDAD.mejora;
const PRECIOS_PUBLICOS = new Set([
  ...Object.values(DESDE),
  ...Object.values(CONTINUIDAD),
  ...Object.values(BOAZ).flatMap((plan) => [plan.mes, plan.anual]),
  BOAZ_ESCALA.mes,
  BOAZ_ESCALA.anual,
  BOAZ_FUNDADOR.mes,
]);

const FICHAS = {
  responde: { pago: "50 % al empezar y 50 % al entregar", despues: CONTINUIDAD_DESDE },
  organiza: { pago: "50 / 50", despues: CONTINUIDAD_DESDE },
  automatiza: { pago: "40 / 30 / 30", despues: MEJORA },
  controla: { pago: "40 / 30 / 30", despues: MEJORA },
  empresa: { pago: "Hitos según su propuesta", despues: null },
};

// La única "comisión" permitida: la del giro de hoteles, que habla de las
// plataformas de reservas, no de pagos.
const COMISION_HOTELES = "sin comisión por cada una";

const normal = (t) => t.replace(/\s+/g, " ").trim();

async function respuesta(page, pregunta) {
  const det = page.locator("details", { has: page.locator("summary", { hasText: pregunta }) });
  await det.locator("summary").click();
  return normal(await det.locator("p").innerText());
}

function fila(page, que) {
  return page
    .getByRole("complementary", { name: "Ficha de la obra" })
    .locator("dl > div", { has: page.locator("dt", { hasText: new RegExp(`^${que}$`) }) })
    .locator("dd");
}

async function rutasPublicas(request) {
  const xml = await (await request.get("/sitemap.xml")).text();
  const rutas = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(rutas.length).toBeGreaterThan(10);
  return [...rutas, "/gym/gracias", "/no-existe"];
}

test("portada: ¿Cómo se paga? y ¿Me hacen descuento? con sus textos", async ({ page }) => {
  await page.goto("/");
  expect(await respuesta(page, "¿Cómo se paga?")).toBe(PREGUNTA_PAGO);
  expect(await respuesta(page, "¿Me hacen descuento?")).toBe(PREGUNTA_DESCUENTO);
  const garantia = await respuesta(page, "¿Qué garantía incluye el sistema?");
  expect(garantia).toMatch(/30 días naturales.*aceptación de la entrega/);
  expect(garantia).toMatch(/sin costo.*atribuibles a STRING.*alcance acordado/);
  expect(garantia).toMatch(/garantía no requiere.*mantenimiento.*funciones nuevas se cotizan por separado/);
  const despues = await respuesta(page, "¿Qué pasa después de la entrega?");
  expect(despues).toContain(`Puedes contratar continuidad desde ${CONTINUIDAD_DESDE} MXN al mes (IVA incluido)`);
  expect(despues).toMatch(/gastos de operación.*mantenimiento.*alojamiento.*respaldos.*servicios externos/);
});

for (const [slug, f] of Object.entries(FICHAS)) {
  test(`ficha de ${slug}: Pago y Después`, async ({ page }) => {
    await page.goto(`/sistemas/${slug}`);
    const pago = fila(page, "Pago");
    const lineas = (await pago.innerText()).split("\n").map(normal).filter(Boolean);
    expect(lineas).toEqual([f.pago, PAGO_ALTERNATIVAS]);

    const despues = normal(await fila(page, "Después").innerText());
    expect(despues).toBe(f.despues
      ? `Desde ${f.despues} MXN al mes IVA incluido Continuidad opcional`
      : "Según su propuesta Continuidad opcional");

    await expect(page.getByText(/Incluimos 30 días naturales de garantía/)).toBeVisible();
    const cuerpo = await page.locator("body").innerText();
    expect(cuerpo.split(MEJORA).length - 1).toBe(f.despues === MEJORA ? 1 : 0);
  });
}

test("/sistemas sigue en el desde de siempre", async ({ page }) => {
  await page.goto("/sistemas");
  const cuerpo = await page.locator("body").innerText();
  expect(cuerpo).toContain(`La continuidad es opcional. Desde ${CONTINUIDAD_DESDE} MXN al mes IVA incluido`);
  expect(cuerpo).not.toContain(MEJORA);
  await expect(page.getByRole("link", { name: "Nuestro estándar de servicio" })).toHaveAttribute("href", "/#como-trabajamos");
});

const LEGALES_BOAZ = ["/boaz/terminos", "/boaz/aviso-de-privacidad"];

test("ninguna página pública trae lo que no se publica de los pagos", async ({ page, request }) => {
  test.setTimeout(120_000);
  const fallas = [];
  for (const ruta of await rutasPublicas(request)) {
    const html = (await (await request.get(ruta)).text()).replaceAll(COMISION_HOTELES, "");
    // "Mercado Pago" solo en los legales de Boaz: es un proveedor real del aviso
    // (lote 24). En el resto del sitio sigue prohibido.
    const prohibidos = [/sin intereses/i, /comisi[oó]n/i];
    prohibidos.push(/financiamiento propio/i, /(?:12|doce) mensualidades/i, /tarjeta[^.]{0,80}en (?:un )?plan mensual/i);
    if (ruta !== "/boaz" && ruta !== "/boaz/terminos") prohibidos.push(/(?:4|cuatro) horas hábiles/i);
    if (!LEGALES_BOAZ.includes(ruta)) prohibidos.push(/mercado\s*pago/i);
    for (const re of prohibidos) {
      if (re.test(html)) fallas.push(`${ruta}: ${re}`);
    }
    await page.goto(ruta);
    const cuerpo = await page.locator("body").innerText();
    for (const [importe] of cuerpo.matchAll(/\$[\d,]+/g)) {
      if (!PRECIOS_PUBLICOS.has(importe)) fallas.push(`${ruta}: importe ajeno a los precios públicos`);
    }
    if (/boceto[^.]{0,80}\$\s?\d/i.test(cuerpo)) fallas.push(`${ruta}: boceto con monto`);
    if (!["/", "/sistemas/automatiza", "/sistemas/controla"].includes(ruta) && html.includes(MEJORA)) {
      fallas.push(`${ruta}: ${MEJORA}`);
    }
  }
  expect(fallas).toEqual([]);
});

for (const width of [375, 1440]) {
  test.describe(`condiciones a ${width} px`, () => {
    test.use({ isMobile: width === 375, hasTouch: width === 375, viewport: { width, height: 900 } });

    test("estándar, precios y fichas legibles", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/#como-trabajamos");
      const estandar = page.getByRole("heading", { name: "Nuestro estándar", exact: true }).locator("..");
      await expect(estandar).toContainText(/Fallas críticas\s*Atención inicial prioritaria dentro de un día hábil/);
      await expect(estandar).toContainText(/Dudas e incidencias normales\s*Respuesta dentro de un día hábil/);
      await expect(estandar).toContainText("te comunicamos el plazo estimado de resolución");
      await expect(estandar).toContainText("de 9 a 19 h, hora del centro de México");
      await expect(estandar).toContainText("sin cobertura 24/7");
      await expect(estandar).toContainText(/Resumen de cada llamada\s*El mismo día, por escrito/);
      await expect(estandar).toContainText(/Avance del proyecto\s*Cada viernes, por escrito/);

      const continuidad = page.getByRole("heading", { name: "El sistema trabaja aunque tu negocio no esté disponible." }).locator("..");
      await expect(continuidad).toContainText("La continuidad es opcional");
      for (const [nombre, desde] of [["Cuida", CONTINUIDAD.cuida], ["Mejora", MEJORA], ["Impulsa", CONTINUIDAD.impulsa]]) {
        await expect(continuidad.getByRole("listitem").filter({ has: page.locator("strong", { hasText: new RegExp(`^${nombre}\\.$`) }) })).toContainText(`Desde ${desde} MXN al mes IVA incluido`);
      }
      await respuesta(page, "¿Cómo se paga?");
      await respuesta(page, "¿Qué garantía incluye el sistema?");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

      for (const slug of ["responde", "empresa"]) {
        await page.goto(`/sistemas/${slug}`);
        await expect(fila(page, "Pago")).toContainText(PAGO_ALTERNATIVAS);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
    });
  });
}
