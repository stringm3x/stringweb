"use client";

import { useLayoutEffect, useReducer, useRef } from "react";
import { Boton } from "@/app/components/ui/Boton";
import { INICIO_COTIZACION, PARTIDAS, PASOS, puedeAprobar, reducirCotizacion } from "./cotizacion";

function enfocar(input) {
  input?.focus();
}

function Partidas({ mostrarExistencias }) {
  return (
    <table aria-label="Partidas de la cotización" className="mt-space-3 w-full border-collapse text-left text-pequeno">
      <thead className="text-texto-suave">
        <tr>
          <th scope="col" className="py-space-2 pr-space-2 font-medium">Partida</th>
          <th scope="col" className="py-space-2 pr-space-2 font-medium">Solicitado</th>
          {mostrarExistencias && <th scope="col" className="py-space-2 font-medium">Disponible</th>}
        </tr>
      </thead>
      <tbody>
        {PARTIDAS.map(({ id, nombre, unidad, solicitadas, disponibles }) => (
          <tr key={id} className="border-t border-hairline">
            <th scope="row" className="py-space-2 pr-space-2 font-medium">{nombre}</th>
            <td className="py-space-2 pr-space-2"><span className="font-mono">{solicitadas}</span> {unidad}</td>
            {mostrarExistencias && <td className="py-space-2"><span className="font-mono">{disponibles}</span> {unidad}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function RecorridoCotizacion() {
  const [cotizacion, dispatch] = useReducer(reducirCotizacion, INICIO_COTIZACION);
  const acciones = useRef(null);
  const devolverFoco = useRef(false);
  const paso = PASOS[cotizacion.fase];
  const enRevision = cotizacion.fase === "revision";
  const aprobada = cotizacion.fase === "aprobada";

  useLayoutEffect(() => {
    if (cotizacion.fase === "solicitud" && devolverFoco.current) {
      devolverFoco.current = false;
      acciones.current?.querySelector("button")?.focus();
    }
  }, [cotizacion.fase]);

  return (
    <div className="rounded-lg border border-hairline bg-superficie">
      <div className="flex flex-wrap items-center justify-between gap-x-space-3 gap-y-space-1 border-b border-hairline px-space-3 py-space-3 font-mono text-xs text-texto-suave sm:px-space-4">
        <p>Demostración simulada · Datos ficticios</p>
        <p>Cotización COT-01</p>
        <p className="w-full font-sans text-pequeno">
          El inventario es ficticio. La aprobación no envía la cotización ni reserva existencias.
        </p>
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <ol role="list" aria-label="Pasos de la cotización" className="grid grid-cols-2 gap-space-2 p-space-3 sm:p-space-4 lg:grid-cols-1 lg:content-start">
          {Object.entries(PASOS).map(([fase, { titulo }], i) => (
            <li
              key={fase}
              aria-current={fase === cotizacion.fase ? "step" : undefined}
              className="flex min-h-[48px] items-baseline gap-space-2 border-l-2 border-hairline px-space-2 py-space-2 text-pequeno text-texto-suave aria-[current=step]:border-acento aria-[current=step]:bg-fondo aria-[current=step]:text-texto"
            >
              <span aria-hidden="true" className={`font-mono text-xs ${fase === cotizacion.fase ? "text-acento" : ""}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-medium">{titulo}</span>
            </li>
          ))}
        </ol>

        <div className="min-w-0 border-t border-hairline p-space-3 sm:p-space-4 lg:border-l lg:border-t-0">
          <h3 className="text-[22px] font-semibold leading-tight">Material de empaque</h3>
          <p className="mt-space-1 text-pequeno text-texto-suave">Solicitud de un cliente de ejemplo</p>

          <div role="status" className="mt-space-4">
            <dl className="grid gap-x-space-5 gap-y-space-2 border-y border-hairline py-space-3 sm:grid-cols-2">
              <div>
                <dt className="text-pequeno text-texto-suave">Estado</dt>
                <dd className="font-semibold text-acento">{paso.estado}</dd>
              </div>
              <div>
                <dt className="text-pequeno text-texto-suave">Responsable del paso</dt>
                <dd className="font-semibold">{paso.responsable}</dd>
              </div>
            </dl>
            <p className="mt-space-3 text-cuerpo text-texto-suave">{paso.detalle}</p>
          </div>

          <Partidas mostrarExistencias={enRevision || aprobada} />

          {enRevision && (
            <fieldset className="mt-space-2 min-w-0 border-t border-hairline pt-space-2">
              <legend className="text-pequeno font-semibold text-texto">Revisión de partidas</legend>
              <p id="revision-ayuda" className="text-pequeno text-texto-suave">
                Marca cada partida después de comparar la cantidad solicitada con la disponible.
              </p>
              {PARTIDAS.map(({ id, nombre }, i) => (
                <label key={id} className="flex min-h-[44px] cursor-pointer items-center gap-space-2 text-pequeno">
                  <input
                    ref={i === 0 ? enfocar : undefined}
                    type="checkbox"
                    className="h-4 w-4 shrink-0 accent-acento [color-scheme:dark]"
                    aria-describedby="revision-ayuda"
                    checked={cotizacion.revisadas.includes(id)}
                    onChange={(e) => dispatch({ tipo: "revisar", id, revisada: e.target.checked })}
                  />
                  Revisé {nombre.toLocaleLowerCase("es-MX")}
                </label>
              ))}
            </fieldset>
          )}

          <div ref={acciones} className="mt-space-3 flex flex-wrap items-center gap-x-space-3 gap-y-space-2">
            <Boton
              variante="secundario"
              disabled={enRevision && !puedeAprobar(cotizacion)}
              onClick={() => dispatch({ tipo: paso.accion })}
            >
              {paso.etiqueta}
            </Boton>
            {cotizacion.fase !== "solicitud" && !aprobada && (
              <Boton variante="texto" flecha={false} onClick={() => {
                devolverFoco.current = true;
                dispatch({ tipo: "reiniciar" });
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
