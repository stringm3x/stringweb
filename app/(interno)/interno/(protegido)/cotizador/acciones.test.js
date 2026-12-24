import { beforeEach, expect, it, vi } from "vitest";
import { exigirCarlos } from "@/app/lib/interno/exigirCarlos";
import { cotizar, leerSupuestosCotizador } from "@/app/lib/interno/cotizador/calculo";
import { calcularCotizacion } from "./acciones";

vi.mock("@/app/lib/interno/exigirCarlos", () => ({ exigirCarlos: vi.fn() }));
vi.mock("@/app/lib/interno/cotizador/calculo", () => ({ cotizar: vi.fn(), leerSupuestosCotizador: vi.fn() }));

beforeEach(() => vi.resetAllMocks());

it("calcula solo después de validar la sesión en el servidor", async () => {
  const formulario = new FormData();
  const denegado = new Error("Sesión fuera de /interno");
  vi.mocked(exigirCarlos).mockRejectedValueOnce(denegado).mockResolvedValueOnce({});
  vi.mocked(leerSupuestosCotizador).mockReturnValue({ remuneracion: "700" });
  vi.mocked(cotizar).mockReturnValue({ resultado: { total: "$1,125" } });

  await expect(calcularCotizacion({}, formulario)).rejects.toBe(denegado);
  expect(leerSupuestosCotizador).not.toHaveBeenCalled();
  expect(cotizar).not.toHaveBeenCalled();
  await expect(calcularCotizacion({}, formulario)).resolves.toEqual({ resultado: { total: "$1,125" } });
  expect(cotizar).toHaveBeenCalledWith(formulario);
});

it("protege una petición del formulario si se retiran los supuestos de producción", async () => {
  vi.mocked(exigirCarlos).mockResolvedValue({});
  vi.mocked(leerSupuestosCotizador).mockReturnValue(null);

  const respuesta = await calcularCotizacion({}, new FormData());
  expect(respuesta).toEqual({ errores: { alcance: "La cotización no está disponible en este momento." } });
  expect(cotizar).not.toHaveBeenCalled();
});
