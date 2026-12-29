"use client";

import { useLayoutEffect, useReducer, useRef, useState } from "react";
import { Boton } from "@/app/components/ui/Boton";
import { MensajeError } from "@/app/components/ui/Campo";
import { ASESORES, HORARIOS, INICIO_VISITA, INMUEBLES, PASOS, PROSPECTOS, reducirVisita } from "./visitas";

// TODO(textos): revisar las instrucciones y etiquetas de la demostración.
const ETAPAS = [
  ["solicitud", "Solicitud"],
  ["asignacion", "Asignación"],
  ["visita", "Visita"],
  ["seguimiento", "Seguimiento"],
];

const SELECT =
  "min-h-[48px] w-full min-w-0 rounded-[12px] border bg-fondo px-3 py-2 text-base text-texto [color-scheme:dark] focus:border-acento focus:shadow-[0_0_0_3px_rgb(var(--acento)/0.22)]";

function Seleccion({ nombre, etiqueta, opciones, invalido }) {
  const id = `visita-${nombre}`;
  return (
    <div className="flex min-w-0 flex-col gap-space-2">
      <label htmlFor={id} className="text-pequeno font-medium">{etiqueta}</label>
      <select
        id={id}
        name={nombre}
        defaultValue=""
        required
        aria-invalid={invalido || undefined}
        aria-describedby={invalido ? `${id}-error` : undefined}
        className={`${SELECT} ${invalido ? "border-alerta" : "border-borde hover:border-borde-hover"}`}
      >
        <option value="" disabled>Selecciona una opción</option>
        {opciones.map(([clave, texto]) => <option key={clave} value={clave}>{texto}</option>)}
      </select>
      {invalido && <MensajeError id={`${id}-error`}>Selecciona una opción para continuar.</MensajeError>}
    </div>
  );
}

const OPCIONES_INMUEBLES = Object.entries(INMUEBLES).map(([id, { nombre, desarrollo }]) => [
  id, `${desarrollo} · ${nombre}`,
]);

function FichaSolicitud({ solicitud }) {
  const inmueble = INMUEBLES[solicitud.inmueble];
  const datos = [
    ["Prospecto", PROSPECTOS[solicitud.prospecto]],
    ["Desarrollo", inmueble.desarrollo],
    ["Inmueble", inmueble.nombre],
    ["Ficha de ejemplo", inmueble.ficha],
    ["Asesor", ASESORES[solicitud.asesor] ?? "Sin asignar"],
    ["Visita simulada", HORARIOS[solicitud.horario] ?? "Por programar"],
  ];

  return (
    <dl className="mt-space-3 grid gap-x-space-4 gap-y-space-2 border-y border-hairline py-space-3 sm:grid-cols-2">
      {datos.map(([etiqueta, dato]) => (
        <div key={etiqueta}>
          <dt className="text-pequeno text-texto-suave">{etiqueta}</dt>
          <dd className={etiqueta === "Visita simulada" && solicitud.horario ? "font-mono" : "font-medium"}>{dato}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RecorridoVisita() {
  const [solicitud, dispatch] = useReducer(reducirVisita, INICIO_VISITA);
  const [camposInvalidos, setCamposInvalidos] = useState([]);
  const acciones = useRef(null);
  const faseAnterior = useRef(solicitud.fase);
  const fase = solicitud.fase;
  const paso = PASOS[fase];
  const pasoActual = fase === "atendido" ? "seguimiento" : fase;

  useLayoutEffect(() => {
    if (faseAnterior.current === fase) return;
    faseAnterior.current = fase;
    acciones.current?.querySelector("select, button")?.focus();
  }, [fase]);

  function avanzar(evento) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const invalidos = [...formulario.querySelectorAll("select:invalid")];
    setCamposInvalidos(invalidos.map(({ name }) => name));
    if (invalidos.length) {
      invalidos[0].focus();
      return;
    }

    dispatch({ tipo: paso.accion, ...Object.fromEntries(new FormData(formulario)) });
  }

  function reiniciar() {
    setCamposInvalidos([]);
    dispatch({ tipo: "reiniciar" });
  }

  return (
    <div className="rounded-lg border border-hairline bg-superficie">
      <div className="space-y-space-1 border-b border-hairline px-space-3 py-space-3 sm:px-space-4">
        <p className="font-mono text-xs text-texto-suave">Demostración simulada · Datos ficticios</p>
        <p className="max-w-[43rem] text-pequeno text-texto-suave">
          Las acciones se registran solo en esta demo. No se consulta disponibilidad real ni se contacta a nadie.
          La visita de ejemplo no aparta ni vende inmuebles.
        </p>
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <ol aria-label="Pasos de la solicitud" role="list" className="grid grid-cols-2 gap-space-2 p-space-3 sm:p-space-4 lg:grid-cols-1 lg:content-start">
          {ETAPAS.map(([clave, etiqueta]) => (
            <li
              key={clave}
              aria-current={clave === pasoActual ? "step" : undefined}
              className="flex min-h-[48px] items-center border-l-2 border-hairline px-space-2 py-space-2 text-pequeno font-medium text-texto-suave aria-[current=step]:border-acento aria-[current=step]:bg-fondo aria-[current=step]:text-texto"
            >
              {etiqueta}
            </li>
          ))}
        </ol>
        <div className="min-w-0 border-t border-hairline p-space-3 sm:p-space-4 lg:border-l lg:border-t-0">
          <h3 className="text-[22px] font-semibold leading-tight">Solicitud de visita</h3>
          <p role="status" className="mt-space-1 text-pequeno font-semibold text-acento">{paso.estado}</p>

          {solicitud.inmueble && <FichaSolicitud solicitud={solicitud} />}
          {fase === "seguimiento" && (
            <p className="mt-space-3 text-pequeno text-texto-suave">
              Queda pendiente registrar la atención de la solicitud. El asesor y el horario de ejemplo aparecen en la ficha.
            </p>
          )}
          {fase === "atendido" && (
            <p className="mt-space-3 text-pequeno text-texto-suave">
              La atención quedó registrada solo en esta demostración. Puedes reiniciar para probar con otro inmueble.
            </p>
          )}

          <div ref={acciones} className="mt-space-3 flex flex-col items-start gap-space-2">
            {paso.accion && (
              <form
                key={fase}
                noValidate
                onSubmit={avanzar}
                onChange={({ target }) => setCamposInvalidos(camposInvalidos.filter((nombre) => nombre !== target.name))}
                className="flex w-full min-w-0 flex-col items-start gap-space-3"
              >
                {fase === "solicitud" && (
                  <div className="grid w-full min-w-0 gap-space-3 sm:grid-cols-2">
                    <Seleccion nombre="prospecto" etiqueta="Prospecto ficticio" opciones={Object.entries(PROSPECTOS)}
                      invalido={camposInvalidos.includes("prospecto")} />
                    <Seleccion nombre="inmueble" etiqueta="Inmueble de interés" opciones={OPCIONES_INMUEBLES}
                      invalido={camposInvalidos.includes("inmueble")} />
                  </div>
                )}
                {fase === "asignacion" && (
                  <Seleccion nombre="asesor" etiqueta="Asesor de ejemplo" opciones={Object.entries(ASESORES)}
                    invalido={camposInvalidos.includes("asesor")} />
                )}
                {fase === "visita" && (
                  <Seleccion nombre="horario" etiqueta="Horario de ejemplo" opciones={Object.entries(HORARIOS)}
                    invalido={camposInvalidos.includes("horario")} />
                )}
                <Boton variante="secundario" type="submit" className="max-w-full text-center">{paso.etiqueta}</Boton>
              </form>
            )}
            {fase !== "solicitud" && (
              <Boton variante="texto" flecha={false} onClick={reiniciar}>Reiniciar demostración</Boton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
