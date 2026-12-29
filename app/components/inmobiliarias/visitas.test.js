import { describe, expect, it } from "vitest";
import { INICIO_VISITA, reducirVisita } from "./visitas";

const registro = { tipo: "registrar", prospecto: "ana", inmueble: "lote-12" };
const asignacion = { tipo: "asignar", asesor: "marco" };
const visita = { tipo: "programar", horario: "jueves" };
const atencion = { tipo: "atender" };

describe("recorrido inmobiliario", () => {
  it("conserva la misma solicitud del registro al seguimiento atendido", () => {
    const registrada = reducirVisita(INICIO_VISITA, registro);
    expect(registrada).toEqual({ fase: "asignacion", prospecto: "ana", inmueble: "lote-12" });
    const asignada = reducirVisita(registrada, asignacion);
    expect(asignada).toEqual({ ...registrada, fase: "visita", asesor: "marco" });
    const programada = reducirVisita(asignada, visita);
    expect(programada).toEqual({ ...asignada, fase: "seguimiento", horario: "jueves" });
    const atendida = reducirVisita(programada, atencion);
    expect(atendida).toEqual({ ...programada, fase: "atendido" });
    expect(reducirVisita(atendida, atencion)).toBe(atendida);
  });

  it("acepta únicamente prospectos, inmuebles, asesores y horarios de ejemplo", () => {
    for (const campos of [{ prospecto: "" }, { inmueble: "ajeno" }, { inmueble: "constructor" }]) {
      expect(reducirVisita(INICIO_VISITA, { ...registro, ...campos })).toBe(INICIO_VISITA);
    }
    const registrada = reducirVisita(INICIO_VISITA, registro);
    expect(reducirVisita(registrada, { ...asignacion, asesor: "externo" })).toBe(registrada);
    const asignada = reducirVisita(registrada, asignacion);
    expect(reducirVisita(asignada, { ...visita, horario: "externo" })).toBe(asignada);
  });

  it("impide saltarse pasos y permite empezar de nuevo desde cualquier etapa", () => {
    const registrada = reducirVisita(INICIO_VISITA, registro);
    const asignada = reducirVisita(registrada, asignacion);
    const programada = reducirVisita(asignada, visita);
    const atendida = reducirVisita(programada, atencion);
    expect(reducirVisita(INICIO_VISITA, asignacion)).toBe(INICIO_VISITA);
    expect(reducirVisita(registrada, visita)).toBe(registrada);
    expect(reducirVisita(asignada, atencion)).toBe(asignada);

    for (const estado of [registrada, asignada, programada, atendida]) {
      expect(reducirVisita(estado, { tipo: "reiniciar" })).toEqual({ fase: "solicitud" });
    }
    const nueva = reducirVisita(INICIO_VISITA, { ...registro, prospecto: "luis", inmueble: "depto-204" });
    expect(nueva).toEqual({ fase: "asignacion", prospecto: "luis", inmueble: "depto-204" });
  });
});
