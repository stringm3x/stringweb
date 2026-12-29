"use client";

import { useState } from "react";
import { Boton } from "@/app/components/ui/Boton";
import { Campo } from "@/app/components/ui/Campo";
import {
  CAMPOS_CONSULTA,
  SOLICITUDES,
  SIN_ASIGNAR,
  consultarSolicitudes,
  prepararBorrador,
} from "@/app/lib/asistente-operacion";

// TODO(textos): validar estos textos de interfaz con Carlos al revisar el lote.
const ERRORES_CONSULTA = {
  campo: "Elige un campo de la lista.",
  valor: "Escribe el dato que quieres buscar.",
  "sin-resultados": "No hay solicitudes que coincidan con ese dato.",
};
const SELECT =
  "w-full min-h-[48px] rounded-[12px] border border-borde bg-fondo px-3 py-2 text-base text-texto hover:border-borde-hover focus:border-acento [color-scheme:dark]";

export function ConsultaSolicitudes() {
  const [campo, setCampo] = useState("id");
  const [valor, setValor] = useState("");
  const [resultado, setResultado] = useState(null);
  const ejemplo = SOLICITUDES[0][campo] ?? SIN_ASIGNAR;
  const error = resultado?.ok === false ? ERRORES_CONSULTA[resultado.error] : undefined;

  function consultar(evento) {
    evento.preventDefault();
    setResultado(consultarSolicitudes(campo, valor));
  }

  return (
    <>
      <form onSubmit={consultar} className="space-y-space-3">
        <div className="flex flex-col gap-space-2">
          <label htmlFor="consulta-campo" className="text-pequeno font-medium">Buscar por</label>
          <select id="consulta-campo" className={SELECT} value={campo} onChange={(evento) => {
            setCampo(evento.target.value);
            setValor("");
            setResultado(null);
          }}>
            {Object.entries(CAMPOS_CONSULTA).map(([clave, etiqueta]) => (
              <option key={clave} value={clave}>{etiqueta}</option>
            ))}
          </select>
        </div>
        <Campo
          id="consulta-valor"
          etiqueta={CAMPOS_CONSULTA[campo]}
          value={valor}
          autoComplete="off"
          onChange={(evento) => {
            setValor(evento.target.value);
            setResultado(null);
          }}
          error={error}
          aria-describedby={error ? "consulta-ayuda consulta-valor-error" : "consulta-ayuda"}
        />
        <p id="consulta-ayuda" className="text-pequeno text-texto-suave">
          Escribe el dato completo. Por ejemplo, <span className={campo === "id" ? "whitespace-nowrap font-mono" : undefined}>{ejemplo}</span>.
        </p>
        <Boton variante="secundario" type="submit">Consultar</Boton>
      </form>
      <div role="status" className="text-pequeno">
        {error && <span className="sr-only">{error}</span>}
        {resultado?.ok && (
          <p className="mt-space-3">
            <span className="font-mono">{resultado.solicitudes.length}</span>{" "}
            {resultado.solicitudes.length === 1 ? "coincidencia en el panel." : "coincidencias en el panel."}
          </p>
        )}
      </div>
      {resultado?.ok && (
        <ul aria-label="Resultados de consulta" className="mt-space-2 divide-y divide-hairline">
          {resultado.solicitudes.map((fila) => (
            <li key={fila.id} className="py-space-2">
              <p className="font-medium">{fila.solicitud}</p>
              <dl className="mt-space-2 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-3 gap-y-1 text-pequeno">
                {Object.entries(CAMPOS_CONSULTA).map(([clave, etiqueta]) => (
                  <div key={clave} className="contents">
                    <dt className="text-texto-suave">{etiqueta}</dt>
                    <dd className={clave === "id" ? "font-mono" : undefined}>{fila[clave] ?? SIN_ASIGNAR}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function enfocarCampo(campo) {
  campo?.focus();
}

export function Seguimiento({ aprobaciones, aprobar, cancelar, limpiarMensaje }) {
  const [id, setId] = useState("");
  const [borrador, setBorrador] = useState(null);
  const seleccion = SOLICITUDES.find((fila) => fila.id === id);

  function crear(evento) {
    evento.preventDefault();
    if (aprobaciones[id]) return;
    limpiarMensaje();
    setBorrador(prepararBorrador(id));
  }

  function terminar(accion) {
    accion(borrador, seleccion);
    setId("");
    setBorrador(null);
  }

  if (borrador) {
    return (
      <form className="space-y-space-3" onSubmit={(evento) => {
        evento.preventDefault();
        if (borrador.texto.trim()) terminar(aprobar);
      }}>
        <Campo
          id="seguimiento-borrador"
          etiqueta={`Borrador para ${seleccion.proyecto}`}
          multilinea
          ref={enfocarCampo}
          value={borrador.texto}
          onChange={(evento) => setBorrador({ ...borrador, texto: evento.target.value })}
          aria-describedby="seguimiento-ayuda"
          rows={5}
          required
        />
        <p id="seguimiento-ayuda" className="text-pequeno text-texto-suave">
          Puedes editar el texto. Al aprobarlo, tu decisión queda registrada solo dentro de la demo. No se envían mensajes.
        </p>
        <div className="flex flex-wrap items-center gap-x-space-3 gap-y-space-2">
          <Boton variante="secundario" type="submit" disabled={!borrador.texto.trim()}>Aprobar borrador</Boton>
          <Boton variante="texto" flecha={false} onClick={() => terminar(cancelar)}>Cancelar borrador</Boton>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={crear} className="space-y-space-3">
      <div className="flex flex-col gap-space-2">
        <label htmlFor="seguimiento-solicitud" className="text-pequeno font-medium">Solicitud para el borrador</label>
        <select id="seguimiento-solicitud" className={SELECT} value={id} onChange={(evento) => setId(evento.target.value)}>
          <option value="">Selecciona una solicitud</option>
          {SOLICITUDES.map((fila) => (
            <option key={fila.id} value={fila.id} disabled={!!aprobaciones[fila.id]}>
              {fila.id} · {fila.proyecto}{aprobaciones[fila.id] ? " · Borrador aprobado" : ""}
            </option>
          ))}
        </select>
      </div>
      <Boton variante="secundario" type="submit" disabled={!id}>Crear borrador</Boton>
    </form>
  );
}
