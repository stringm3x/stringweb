import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { borrarBorradorCotizador, guardarBorradorCotizador, leerBorradorCotizador } from "./borrador";

const CAMPOS = new Set(["remuneracion", "horas-boceto", "parcialidad-0", "nivel"]);
const entradas = { remuneracion: "7130", "horas-boceto": "10", nivel: "empresa", "parcialidad-0": "40" };

beforeEach(() => {
  const valores = new Map();
  vi.stubGlobal("window", {
    sessionStorage: {
      getItem: (clave) => valores.get(clave) ?? null,
      setItem: (clave, valor) => valores.set(clave, valor),
      removeItem: (clave) => valores.delete(clave),
    },
  });
});

afterEach(() => vi.unstubAllGlobals());

it("recupera el borrador de la pestaña y lo borra al descartar o salir", () => {
  guardarBorradorCotizador("misma-sesion", entradas, 3);
  expect(leerBorradorCotizador("misma-sesion", CAMPOS, 12)).toMatchObject({ entradas, cantidad: 3 });
  borrarBorradorCotizador();
  expect(leerBorradorCotizador("misma-sesion", CAMPOS, 12)).toBeNull();
});

it("borra el borrador de una sesión anterior", () => {
  guardarBorradorCotizador("sesion-anterior", entradas, 2);
  expect(leerBorradorCotizador("sesion-nueva", CAMPOS, 12)).toBeNull();
  expect(leerBorradorCotizador("sesion-anterior", CAMPOS, 12)).toBeNull();
});

it.each([
  [{ ...entradas, ajeno: "123" }, 2],
  [{ ...entradas, nivel: { id: "empresa" } }, 2],
  [entradas, 13],
  [entradas, 1.5],
])("omite datos ajenos, tipos y cantidades de pagos dañados (%j, %s)", (campos, cantidad) => {
  guardarBorradorCotizador("misma-sesion", campos, cantidad);
  expect(leerBorradorCotizador("misma-sesion", CAMPOS, 12)).toBeNull();
});

it("tolera el almacenamiento bloqueado", () => {
  vi.stubGlobal("window", { get sessionStorage() { throw new Error("Bloqueado"); } });
  expect(() => guardarBorradorCotizador("misma-sesion", entradas, 2)).not.toThrow();
  expect(leerBorradorCotizador("misma-sesion", CAMPOS, 12)).toBeNull();
  expect(() => borrarBorradorCotizador()).not.toThrow();
});
