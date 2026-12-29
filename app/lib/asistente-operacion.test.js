import { describe, expect, it } from "vitest";
import {
  SOLICITUDES,
  consultarSolicitudes,
  detectarPendientes,
  prepararBorrador,
} from "./asistente-operacion";

describe("herramientas del asistente de operación", () => {
  it.each([
    ["id", " sol-02 ", 1],
    ["proyecto", "Arboleda Sur", 2],
    ["estado", "Pendiente de respuesta", 1],
    ["responsable", "Ana", 1],
    ["responsable", "Sin asignar", 0],
  ])("consulta por %s con %s y devuelve la fila existente", (campo, valor, indice) => {
    expect(consultarSolicitudes(campo, valor)).toEqual({ ok: true, solicitudes: [SOLICITUDES[indice]] });
  });

  it("rechaza identificadores, valores y campos que no admite", () => {
    expect(consultarSolicitudes("id", "SOL-99")).toEqual({ ok: false, error: "sin-resultados" });
    expect(consultarSolicitudes("proyecto", "Loma")).toEqual({ ok: false, error: "sin-resultados" });
    expect(consultarSolicitudes("id", " ")).toEqual({ ok: false, error: "valor" });
    expect(consultarSolicitudes("enviar", "SOL-01")).toEqual({ ok: false, error: "campo" });
    expect(consultarSolicitudes("toString", "SOL-01")).toEqual({ ok: false, error: "campo" });
    expect(prepararBorrador("SOL-99")).toBeNull();
  });

  it("devuelve las dos solicitudes que requieren atención", () => {
    expect(detectarPendientes()).toEqual(SOLICITUDES.slice(0, 2));
    expect(detectarPendientes([])).toEqual([]);
    const atendidaSinAsignacion = { ...SOLICITUDES[2], responsable: null };
    expect(detectarPendientes([atendidaSinAsignacion])).toEqual([]);
  });

  it("prepara un borrador con la solicitud elegida y conserva el panel", () => {
    const antes = structuredClone(SOLICITUDES);
    expect(prepararBorrador("SOL-01")).toEqual({
      idSolicitud: "SOL-01",
      texto: "Hola. ¿Me pueden compartir el estado de la solicitud «Confirmar disponibilidad del lote 42» de Loma Clara? Gracias.",
    });
    expect(SOLICITUDES).toEqual(antes);
  });
});
