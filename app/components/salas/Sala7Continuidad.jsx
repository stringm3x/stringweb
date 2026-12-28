import { Capas } from "./Capas";
import { Escenario } from "./Escenario";
import { CUERPO, ETIQUETA, SALA, TITULAR } from "./estilos";
import { ALCANCE_CONTINUIDAD } from "@/app/lib/condiciones-comerciales";
import { CONTINUIDAD } from "@/app/lib/precios";
import { IvaIncluido } from "../ui/IvaIncluido";

// Sala 7 · Continuidad · Danza (docs/textos.md), de vuelta en noche. Las
// cintas son decorativas porque el texto se entiende sin ellas. "El sistema
// sigue trabajando, a su ritmo": se mecen y se voltean despacio, sin parar,
// solo mientras la sala está en pantalla (app/salas.css, .danza). Con menos
// movimiento, quietas.
const PLANES = [
  { nombre: "Cuida", desde: CONTINUIDAD.cuida, texto: "Mantenimiento y soporte." },
  { nombre: "Mejora", desde: CONTINUIDAD.mejora, texto: "Lo de Cuida, más ajustes y mejoras." },
  { nombre: "Impulsa", desde: CONTINUIDAD.impulsa, texto: "Lo de Mejora, más análisis." },
];

export function Sala7Continuidad() {
  return (
    <section data-theme="noche" className={SALA}>
      <div className="mx-auto flex max-w-contenido flex-col gap-space-6">
        <div className="flex max-w-[760px] flex-col gap-space-4">
          <p className={ETIQUETA}>CONTINUIDAD</p>
          <h2 className={TITULAR}>El sistema trabaja aunque tu negocio no esté disponible.</h2>
          <p className={CUERPO}>
            La continuidad es opcional. Puedes contratar un plan mensual para cuidar tu sistema después de la entrega.
          </p>
          <ul className="flex flex-col border-t border-hairline">
            {PLANES.map((plan) => (
              <li key={plan.nombre} className={`border-b border-hairline py-space-3 ${CUERPO}`}>
                <p><strong className="font-semibold text-texto">{plan.nombre}.</strong> {plan.texto}</p>
                <p className="mt-space-1 font-mono text-cifra font-medium text-texto">
                  Desde {plan.desde} MXN al mes <IvaIncluido />
                </p>
              </li>
            ))}
          </ul>
          <p className={CUERPO}>{ALCANCE_CONTINUIDAD}</p>
        </div>
        <Escenario modo="visible" className="danza">
          <Capas carpeta="sala7" capas={["cinta-oro", "cinta-roja", "cinta-verde"]} ancho={1136} alto={360} alt="" />
        </Escenario>
      </div>
    </section>
  );
}
