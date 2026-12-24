import fs from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// /interno en producción, sin sesión (npm run test:e2e:interno, a 390 px).
// Corre con playwright.produccion.config.mjs; el config de dev lo ignora.

function cabecerasPrivadas(res, ruta) {
  const h = res.headers();
  expect(h["x-robots-tag"], ruta).toMatch(/noindex/);
  expect(h["x-robots-tag"], ruta).toMatch(/nofollow/);
  // Obligatorio: no-store. Deseable: private.
  expect(h["cache-control"], ruta).toMatch(/no-store/);
  if (!/private/.test(h["cache-control"])) test.info().annotations.push({ type: "aviso", description: `${ruta} sin private` });
}

test("sin sesión, /interno/diagnostico redirige a /interno/entrar", async ({ page, request }) => {
  const directo = await request.get("/interno/diagnostico", { maxRedirects: 0 });
  expect([307, 308]).toContain(directo.status());
  expect(new URL(directo.headers().location, "http://x").pathname).toBe("/interno/entrar");
  cabecerasPrivadas(directo, "redirect de /interno/diagnostico");

  await page.goto("/interno/diagnostico");
  await expect(page).toHaveURL(/\/interno\/entrar$/);
  await expect(page.getByRole("heading", { level: 1, name: "Entrar" })).toBeVisible();
});

test("el banco del diagnóstico (/muestrario/diagnostico) da 404 en producción (lote 20)", async ({ request }) => {
  const res = await request.get("/muestrario/diagnostico", { maxRedirects: 0 });
  expect(res.status()).toBe(404);
  expect(await res.text()).not.toMatch(/Nada de esto se guarda/);
});

test("/interno, el cotizador y rutas que no existen van a la entrada sin sesión", async ({ request }) => {
  for (const ruta of ["/interno", "/interno/no-existe", "/interno/cotizador", "/interno/cotizador/sesion"]) {
    const res = await request.get(ruta, { maxRedirects: 0 });
    expect([307, 308], ruta).toContain(res.status());
    expect(new URL(res.headers().location, "http://x").pathname, ruta).toBe("/interno/entrar");
    cabecerasPrivadas(res, ruta);
  }
});

test("el cotizador exige sesión también para enviar datos", async ({ request }) => {
  const res = await request.post("/interno/cotizador", {
    maxRedirects: 0,
    form: { "horas-desarrollo": "4" },
  });
  expect(res.status()).toBe(307);
  expect(new URL(res.headers().location, "http://x").pathname).toBe("/interno/entrar");
  cabecerasPrivadas(res, "POST de /interno/cotizador");
});

test("la entrada limpia el borrador de la misma pestaña al rechazar una sesión", async ({ page }) => {
  await page.goto("/interno/entrar");
  await page.evaluate(() => sessionStorage.setItem("interno-cotizador-v1", '{"huella":"de-prueba","entradas":{},"cantidad":2}'));
  await page.goto("/interno/cotizador");
  await expect(page).toHaveURL(/\/interno\/entrar$/);
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("interno-cotizador-v1"))).toBeNull();
  await expect(page.getByRole("heading", { name: "Cotizador de STRING" })).toHaveCount(0);
});

test("/interno/entrar responde con X-Robots-Tag noindex y Cache-Control no-store", async ({ request }) => {
  for (const ruta of ["/interno/entrar", "/interno/entrar?error=1"]) {
    const res = await request.get(ruta);
    expect(res.status(), ruta).toBe(200);
    cabecerasPrivadas(res, ruta);
  }
});

test("/interno/entrar: noindex sin canonical, Open Graph ni Twitter", async ({ page }) => {
  await page.goto("/interno/entrar");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex.*nofollow|nofollow.*noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('meta[property^="og:"]')).toHaveCount(0);
  await expect(page.locator('meta[name^="twitter:"]')).toHaveCount(0);
});

test("/interno/entrar sin datos estructurados (lote 18)", async ({ page }) => {
  await page.goto("/interno/entrar");
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test("/interno/entrar sin la barra ni el pie del sitio", async ({ page }) => {
  await page.goto("/interno/entrar");
  await expect(page.locator("footer")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Solicitar diagnóstico" })).toHaveCount(0);
});

test("sin variables de Supabase, entrar no deja pasar", async ({ page }) => {
  await page.goto("/interno/entrar");
  await page.getByLabel("Correo").fill("alguien@ejemplo.mx");
  await page.getByLabel("Contraseña").fill("cualquiera");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("No se pudo entrar. Revisa los datos.")).toBeVisible();
  await expect(page).toHaveURL(/\/interno\/entrar\?error=1$/);
});

for (const ruta of ["/interno/entrar", "/interno/entrar?error=1"]) {
  test(`axe sin fallas WCAG A/AA en ${ruta} a 390 px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(ruta);
    await page.waitForLoadState("load");
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
  });
}

test("las páginas públicas no pasan por el proxy de /interno", async ({ request }) => {
  for (const ruta of ["/", "/sistemas/responde", "/productos", "/boaz"]) {
    const res = await request.get(ruta);
    expect(res.status(), ruta).toBe(200);
    expect(res.headers()["x-robots-tag"], ruta).toBeUndefined();
  }
});

// Lote 25: los precios internos y los textos de /interno se leen en el
// servidor después de exigirCarlos() y llegan como props. En el build, ningún
// archivo estático de JS (que se baja sin sesión) los trae. El webServer de
// este config arma el build antes de las pruebas.
test("ningún archivo de .next/static trae precios internos ni textos de /interno", () => {
  const ESTATICO = path.resolve(".next/static");
  expect(fs.existsSync(ESTATICO)).toBe(true);
  const archivos = fs
    .readdirSync(ESTATICO, { recursive: true })
    .map((f) => path.join(ESTATICO, f))
    .filter((f) => fs.statSync(f).isFile() && /\.(js|css|json|txt|map)$/.test(f));
  expect(archivos.length).toBeGreaterThan(10);

  const PROHIBIDOS = [
    // Precios que no se publican (precios-interno.js).
    "$80,000",
    "$7,500",
    "BOCETO",
    "EMPRESA_MINIMO",
    // Supuestos y cálculo del cotizador.
    "COTIZADOR_SUPUESTOS",
    "costoMensual",
    "divisorVenta",
    // Textos de la herramienta del lote 20.
    "nunca menos de",
    "Te dejan plantado",
    "Soy Carlos, el creador de Boaz",
    "Pro se paga con",
    // El guion y las fichas del lote 25.
    "Aguanta el silencio",
    "Colegiaturas con estado de cuenta",
    "Mapa de procesos antes de cotizar",
    "gracias por tu tiempo",
  ];
  const hallados = archivos.flatMap((f) => {
    const texto = fs.readFileSync(f, "utf8");
    return PROHIBIDOS.filter((p) => texto.includes(p)).map((p) => `${path.relative(ESTATICO, f)}: ${p}`);
  });
  expect(hallados).toEqual([]);
});
