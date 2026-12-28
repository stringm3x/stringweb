import { describe, expect, it } from "vitest";
import { CONTENIDO_DIAGNOSTICO, NICHOS } from "./condiciones-vigentes";
import { CONTENIDO_DIAGNOSTICO as CONTENIDO_BASE } from "../diagnostico/contenido";
import { OFERTAS } from "../diagnostico/ofertas";
import { armarResumen, datosPropuesta } from "../diagnostico/resumen";

const datos = { contenido: CONTENIDO_DIAGNOSTICO, ofertas: OFERTAS };

describe("condiciones para propuestas nuevas", () => {
  it.each(["responde", "organiza", "automatiza", "controla", "empresa"])(
    "indica que la continuidad de %s es opcional en el resumen y los datos",
    (nivel) => {
      const estado = { nivel, prospecto: { giro: "barberia" } };
      expect(armarResumen(estado, datos)).toMatch(/continuidad (es )?opcional/);
      expect(datosPropuesta(estado, datos)).toMatch(/Continuidad opcional: .* MXN al mes con IVA incluido/);
    },
  );

  it("separa la atención inicial del plazo de resolución en el guion vigente", () => {
    const objeciones = NICHOS.find(({ id }) => id === "b2b").objeciones;
    const soporte = objeciones.find(({ dice }) => dice === "¿Y si se cae el sistema y no puedo surtir?");
    expect(soporte.respuesta).toContain("atención inicial prioritaria dentro de un día hábil");
    expect(soporte.respuesta).toMatch(/evaluar.*plazo estimado de resolución/);
    expect(soporte.nota).toContain("hora del centro de México");
    expect(soporte.nota).toContain("sin cobertura 24/7");
  });

  it.each(["academias", "b2b", "tiendas"])("condiciona los meses con tarjeta en %s", (id) => {
    const { objeciones } = NICHOS.find((nicho) => nicho.id === id);
    expect(objeciones.some(({ nota }) => /verifica primero la modalidad y las condiciones/.test(nota))).toBe(true);
    expect(JSON.stringify(objeciones)).not.toMatch(/plan mensual/i);
  });

  it("conserva las plantillas de gimnasio", () => {
    expect(CONTENIDO_DIAGNOSTICO.RESUMEN.gimnasio).toBe(CONTENIDO_BASE.RESUMEN.gimnasio);
  });
});
