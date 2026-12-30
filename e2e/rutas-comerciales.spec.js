import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { whatsappUrl } from "../app/lib/contacto.js";

const DIRECTORIOS = ["/tu-negocio", "/tu-negocio/empresas"];
const NICHOS = [
  ["Distribuidoras y mayoristas", "/tu-negocio/distribuidoras", "Cotizaciones por revisar, pedidos y saldos por cobrar."],
  ["Escuelas y academias", "/tu-negocio/escuelas", "Solicitudes de informes, inscripciones y grupos."],
  ["Inmobiliarias", "/tu-negocio/inmobiliarias", "Solicitudes, asesores y visitas por desarrollo."],
];

test("los dos directorios conectan las mismas tarjetas con sus nichos", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const ruta of DIRECTORIOS) {
    await page.goto(ruta);
    await expect(page.getByRole("link", { name: /Soluciones según tu operación/i })).toHaveCount(3);
    for (const [nombre, destino, descripcion] of NICHOS) {
      const tarjeta = page.getByRole("link", { name: new RegExp(nombre) });
      await expect(tarjeta).toHaveAttribute("href", destino);
      await expect(tarjeta).toContainText(descripcion);
      await expect(tarjeta).toContainText(/Soluciones según tu operación/i);
      await expect(tarjeta).not.toContainText("$");
    }
    await expect(page.getByRole("link", { name: /Hoteles.*DESDE \$46,500.*IVA incluido/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Cadenas y franquicias.*SE COTIZA/ })).toBeVisible();
  }

  await page.goto("/tu-negocio");
  await expect(page.getByRole("link", { name: /Barberías y estéticas.*DESDE \$9,500.*IVA incluido/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Gimnasios.*CONOCE BOAZ/ })).toBeVisible();
  const tarjeta = page.getByRole("link", { name: /Escuelas y academias/ });
  await tarjeta.press("Enter");
  await expect(page).toHaveURL(/\/tu-negocio\/escuelas$/);
  await page.getByRole("link", { name: "Tu negocio · Empresas" }).press("Enter");
  await expect(page).toHaveURL(/\/tu-negocio\/empresas$/);
});

test("las rutas comerciales son directas, se indexan una vez y llevan a los CTA vigentes", async ({ page, request }) => {
  const sitemap = await request.get("/sitemap.xml", { maxRedirects: 0 });
  expect(sitemap.status()).toBe(200);
  const urls = Array.from((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);

  for (const ruta of [...DIRECTORIOS, ...NICHOS.map(([, destino]) => destino)]) {
    const res = await request.get(ruta, { maxRedirects: 0 });
    expect(res.status(), ruta).toBe(200);
    await page.goto(ruta);
    const canonical = `https://www.stringwebs.com${ruta}`;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
    expect(urls.filter((url) => url === canonical), ruta).toHaveLength(1);
    const imagen = new URL(await page.locator('meta[property="og:image"]').getAttribute("content"));
    expect(imagen.pathname).toContain(`${ruta}/opengraph-image`);
    const resImagen = await request.get(imagen.pathname + imagen.search, { maxRedirects: 0 });
    expect(resImagen.status(), imagen.pathname).toBe(200);

    if (ruta === "/tu-negocio/empresas") continue;
    const whatsapp = page.getByRole("link", { name: "Escríbenos por WhatsApp", exact: true });
    await expect(whatsapp).toHaveAttribute("href", whatsappUrl());
    await expect(whatsapp).toHaveAttribute("target", "_blank");
    await expect(whatsapp).toHaveAttribute("rel", "noopener noreferrer");
    const diagnostico = page.getByRole("link", { name: "Solicitar diagnóstico gratuito", exact: true });
    for (const enlace of await diagnostico.all()) await expect(enlace).toHaveAttribute("href", "/diagnostico");
    await expect(diagnostico.first()).toBeVisible();
  }

  expect((await request.get("/diagnostico", { maxRedirects: 0 })).status()).toBe(200);
  for (const nivel of ["responde", "organiza", "automatiza", "controla", "empresa"]) {
    expect((await request.get(`/sistemas/${nivel}`, { maxRedirects: 0 })).status(), nivel).toBe(200);
  }
  expect((await request.get("/tu-negocio/no-existe", { maxRedirects: 0 })).status()).toBe(404);
});

for (const width of [375, 1440]) {
  test.describe(`directorios a ${width} px`, () => {
    test.use({ viewport: { width, height: 900 }, isMobile: width === 375, hasTouch: width === 375 });

    test("sin desbordamiento y accesibles con axe", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const ruta of DIRECTORIOS) {
        await page.goto(ruta);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), ruta).toBe(width);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(violations.map(({ id }) => id), ruta).toEqual([]);
      }
    });
  });
}
