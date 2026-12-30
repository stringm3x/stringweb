"use client";

import { useRef, useState } from "react";
import { Boton } from "@/app/components/ui/Boton";

// TODO(textos): revisar las etiquetas y la situación ficticia con Carlos.
const PASOS = [
  {
    titulo: "Pide informes",
    estado: "Por registrar",
    responsable: "Por asignar",
    detalle: "Una persona pregunta por los horarios del taller de dibujo.",
    accion: "Registrar solicitud",
  },
  {
    titulo: "Recepción registra",
    estado: "Registrada",
    responsable: "Recepción",
    detalle: "Recepción registra el taller y el turno de interés. La solicitud queda lista para asignar.",
    accion: "Asignar y dar seguimiento",
  },
  {
    titulo: "Asignación y seguimiento",
    estado: "En seguimiento",
    responsable: "Coordinación",
    detalle: "Coordinación comparte el horario del grupo y pregunta si le funciona.",
    accion: "Confirmar inscripción",
  },
  {
    titulo: "Inscripción",
    estado: "Inscripción simulada confirmada",
    responsable: "Coordinación",
    detalle: "La persona acepta el horario y coordinación deja registrada la inscripción en la demo.",
    accion: "Reiniciar recorrido",
  },
];

export function RecorridoInscripcion() {
  const [indice, setIndice] = useState(0);
  const acciones = useRef(null);
  const paso = PASOS[indice];
  const ultimo = indice === PASOS.length - 1;

  return (
    <div className="rounded-lg border border-hairline bg-superficie">
      <div className="flex flex-wrap items-center justify-between gap-x-space-3 gap-y-space-1 border-b border-hairline px-space-3 py-space-3 font-mono text-xs text-texto-suave sm:px-space-4">
        <p>Demostración simulada · Datos ficticios</p>
        <p>Solicitud ESC-01</p>
        <p className="w-full font-sans text-pequeno">
          La inscripción solo se simula. No se envían avisos ni se registran pagos reales.
        </p>
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <ol role="list" aria-label="Pasos de la solicitud" className="grid grid-cols-2 gap-space-2 p-space-3 sm:p-space-4 lg:grid-cols-1 lg:content-start">
          {PASOS.map(({ titulo }, i) => (
            <li
              key={titulo}
              aria-current={i === indice ? "step" : undefined}
              className="flex min-h-[48px] items-baseline gap-space-2 border-l-2 border-hairline px-space-2 py-space-2 text-pequeno text-texto-suave aria-[current=step]:border-acento aria-[current=step]:bg-fondo aria-[current=step]:text-texto"
            >
              <span aria-hidden="true" className={`font-mono text-xs ${i === indice ? "text-acento" : ""}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-medium">{titulo}</span>
            </li>
          ))}
        </ol>

        <div className="min-w-0 border-t border-hairline p-space-3 sm:p-space-4 lg:border-l lg:border-t-0">
          <h3 className="text-[22px] font-semibold leading-tight">Taller de dibujo</h3>
          <p className="mt-space-1 text-pequeno text-texto-suave">Grupo de principiantes · Turno vespertino</p>

          <div role="status" className="mt-space-4">
            <dl className="grid gap-x-space-5 gap-y-space-2 border-y border-hairline py-space-3 sm:grid-cols-2">
              <div>
                <dt className="text-pequeno text-texto-suave">Estado</dt>
                <dd className="font-semibold text-acento">{paso.estado}</dd>
              </div>
              <div>
                <dt className="text-pequeno text-texto-suave">Responsable</dt>
                <dd className="font-semibold">{paso.responsable}</dd>
              </div>
            </dl>
            <p className="mt-space-3 text-cuerpo text-texto-suave">{paso.detalle}</p>
          </div>

          <div ref={acciones} className="mt-space-3 flex flex-wrap items-center gap-x-space-3 gap-y-space-2">
            <Boton variante="secundario" onClick={() => setIndice((actual) => (actual + 1) % PASOS.length)}>
              {paso.accion}
            </Boton>
            {indice > 0 && !ultimo && (
              <Boton variante="texto" flecha={false} onClick={() => {
                setIndice(0);
                acciones.current?.querySelector("button")?.focus();
              }}>
                Reiniciar recorrido
              </Boton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
