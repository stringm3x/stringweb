import { describe, expect, it } from "vitest";
import { costoHoraInicial, cotizar, leerSupuestosCotizador } from "./calculo";

// Valores ficticios. Los supuestos de STRING se configuran solo en el servidor.
const SUPUESTOS = {
  remuneracion: "700", gastosFijos: "20", capacidad: "12", reserva: "25", margen: "20", iva: "20", multiplo: "25",
};

function formulario(cambios = {}, parcialidades = []) {
  const datos = new FormData();
  const campos = { ...SUPUESTOS, nivel: "responde", forma: "parcialidades", "horas-desarrollo": "10", ...cambios };
  for (const [campo, valor] of Object.entries(campos)) datos.set(campo, valor);
  for (const porcentaje of parcialidades) datos.append("parcialidad", porcentaje);
  return datos;
}

describe("cotizador privado", () => {
  it("valida los supuestos privados y excluye campos ajenos", () => {
    expect(leerSupuestosCotizador(JSON.stringify({ ...SUPUESTOS, extra: "ignorar" }))).toEqual(SUPUESTOS);
    for (const invalida of ["", "{}", "null", JSON.stringify({ ...SUPUESTOS, capacidad: "0" })]) {
      expect(leerSupuestosCotizador(invalida)).toBeNull();
    }
  });

  it("calcula la tarifa inicial y cotiza horas sin gastos con IVA", () => {
    expect(costoHoraInicial(SUPUESTOS)).toBe("$60");
    expect(cotizar(formulario()).resultado).toMatchObject({
      costoHora: "$60", costoBase: "$600", reserva: "$150", ventaObjetivo: "$937.50",
      subtotal: "$937.50", iva: "$187.50", total: "$1,125",
    });
  });

  it("suma entregables y gastos directos antes de redondear y dividir los pagos", () => {
    const { resultado } = cotizar(formulario({
      "horas-desarrollo": "4.25", "horas-pruebas": "5.75", "directos-integraciones": "1,000",
      "directos-seguridad": "30", nivel: "automatiza",
    }));
    expect(resultado).toMatchObject({
      manoDeObra: "$600", gastosDirectos: "$1,030", costoBase: "$1,630", total: "$3,075",
      pagos: [
        { porcentaje: 40, monto: "$1,230" },
        { porcentaje: 30, monto: "$922.50" },
        { porcentaje: 30, monto: "$922.50" },
      ],
    });
  });

  it("edita todos los supuestos y conserva un múltiplo exacto con una tarifa fraccionaria", () => {
    const { resultado } = cotizar(formulario({
      remuneracion: "25", gastosFijos: "5", capacidad: "7", reserva: "20", margen: "10",
      iva: "25", multiplo: "50", "horas-desarrollo": "7",
    }));
    expect(resultado).toMatchObject({ costoHora: "$4.29", costoBase: "$30", ventaObjetivo: "$40", total: "$50" });
  });

  it("solo suma herramientas del proyecto y separa los cargos mensuales", () => {
    const { resultado } = cotizar(formulario({ herramientas: "50", recurrentes: "310", mantenimiento: "720" }));
    expect(resultado).toMatchObject({
      gastosDirectos: "$50", costoBase: "$650", total: "$1,225", recurrentes: "$310", mantenimiento: "$720",
    });
  });

  it.each([
    ["responde", [50, 50]], ["organiza", [50, 50]], ["automatiza", [40, 30, 30]], ["controla", [40, 30, 30]],
  ])("aplica la distribución de %s", (nivel, porcentajes) => {
    const { resultado } = cotizar(formulario({ nivel }));
    expect(resultado.pagos.map((pago) => pago.porcentaje)).toEqual(porcentajes);
  });

  it("permite pagar Empresa al inicio sin configurar parcialidades", () => {
    expect(cotizar(formulario({ nivel: "empresa", forma: "completo" })).resultado.pagos).toEqual([
      { porcentaje: 100, monto: "$1,125" },
    ]);
  });

  it("distribuye centavos de Empresa sin descuadrar el total", () => {
    const { resultado } = cotizar(formulario({
      nivel: "empresa", "horas-desarrollo": "", "directos-boceto": "100.01", iva: "0",
      reserva: "0", margen: "0", multiplo: "0.01",
    }, ["33.33", "33.33", "33.34"]));
    expect(resultado.total).toBe("$100.01");
    expect(resultado.pagos.map(({ monto }) => monto)).toEqual(["$33.33", "$33.34", "$33.34"]);
  });

  it.each([
    [["40", "50"], "pagos"], [["0", "100"], "parcialidad-0"], [["100"], "pagos"],
    [Array(13).fill("8"), "pagos"],
  ])("rechaza porcentajes incompletos o inválidos de Empresa (%j)", (pagos, campo) => {
    expect(cotizar(formulario({ nivel: "empresa" }, pagos)).errores[campo]).toBeTruthy();
  });

  it.each([
    ["capacidad", "0"], ["margen", "100"], ["margen", "100.01"], ["iva", "101"], ["multiplo", ""],
    ["remuneracion", "-1"], ["gastosFijos", "Infinity"], ["horas-pruebas", "2e3"], ["directos-boceto", "2,1"],
    ["herramientas", "1.001"], ["recurrentes", "1/2"], ["mantenimiento", "-5"],
    ["nivel", "boaz"], ["forma", "otra"],
  ])("rechaza %s=%s", (campo, valor) => {
    const respuesta = cotizar(formulario({ [campo]: valor }));
    expect(respuesta.errores[campo]).toBeTruthy();
    expect(respuesta.resultado).toBeUndefined();
  });

  it("rechaza un alcance sin costo y una parcialidad que quedaría en cero", () => {
    expect(cotizar(formulario({ "horas-desarrollo": "", recurrentes: "250" })).errores.alcance).toBeTruthy();
    expect(cotizar(formulario({
      "horas-desarrollo": "", "directos-boceto": "0.01", multiplo: "0.01", margen: "0", reserva: "0", iva: "0",
    })).errores.pagos).toBeTruthy();
  });
});
