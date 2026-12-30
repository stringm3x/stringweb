import { describe, expect, it } from "vitest";
import { INICIO_COTIZACION, PARTIDAS, puedeAprobar, reducirCotizacion } from "./cotizacion";

const preparar = () => reducirCotizacion(INICIO_COTIZACION, { tipo: "preparar" });
const turnar = () => reducirCotizacion(preparar(), { tipo: "turnar" });
const revisar = (estado, id, revisada = true) => reducirCotizacion(estado, { tipo: "revisar", id, revisada });
const aprobar = (estado) => reducirCotizacion(estado, { tipo: "aprobar" });

describe("recorrido simulado de cotización", () => {
  it("prepara el borrador y permite turnarlo una sola vez", () => {
    expect(reducirCotizacion(INICIO_COTIZACION, { tipo: "turnar" })).toBe(INICIO_COTIZACION);
    const borrador = preparar();
    expect(borrador.fase).toBe("borrador");
    expect(reducirCotizacion(borrador, { tipo: "preparar" })).toBe(borrador);
    const enRevision = turnar();
    expect(enRevision.fase).toBe("revision");
    expect(reducirCotizacion(enRevision, { tipo: "turnar" })).toBe(enRevision);
  });

  it("exige revisar cada partida real de la solicitud", () => {
    const [primera, segunda] = PARTIDAS;
    const enRevision = turnar();
    expect(aprobar(INICIO_COTIZACION)).toBe(INICIO_COTIZACION);
    expect(revisar(INICIO_COTIZACION, primera.id)).toBe(INICIO_COTIZACION);
    expect(revisar(enRevision, "sin-partida")).toBe(enRevision);
    expect(aprobar(enRevision)).toBe(enRevision);

    const parcial = revisar(enRevision, primera.id);
    expect(revisar(parcial, primera.id).revisadas).toEqual([primera.id]);
    expect(puedeAprobar(parcial)).toBe(false);
    expect(aprobar(parcial)).toBe(parcial);

    const completa = revisar(parcial, segunda.id);
    expect(puedeAprobar(completa)).toBe(true);
    expect(puedeAprobar(revisar(completa, segunda.id, false))).toBe(false);
    expect(puedeAprobar(completa, [])).toBe(false);
    const sinExistencias = [{ ...primera, disponibles: 0 }, segunda];
    expect(puedeAprobar(completa, sinExistencias)).toBe(false);
  });

  it("registra una sola aprobación y limpia la revisión al reiniciar", () => {
    const completa = PARTIDAS.reduce((estado, { id }) => revisar(estado, id), turnar());
    const aprobada = aprobar(completa);
    expect(aprobada.fase).toBe("aprobada");
    expect(aprobada.revisadas).toEqual(PARTIDAS.map(({ id }) => id));
    expect(aprobar(aprobada)).toBe(aprobada);
    expect(revisar(aprobada, PARTIDAS[0].id, false)).toBe(aprobada);

    const reiniciada = reducirCotizacion(aprobada, { tipo: "reiniciar" });
    expect(reiniciada).toBe(INICIO_COTIZACION);
    expect(reiniciada.revisadas).toEqual([]);
  });
});
