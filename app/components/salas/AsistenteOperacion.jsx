"use client";

import { lazy, Suspense, useRef, useState } from "react";
import { Boton } from "@/app/components/ui/Boton";

const ConsultaSolicitudes = lazy(() => import("./FormulariosAsistente").then((modulo) => ({
  default: modulo.ConsultaSolicitudes,
})));
const Seguimiento = lazy(() => import("./FormulariosAsistente").then((modulo) => ({
  default: modulo.Seguimiento,
})));

// TODO(textos): validar estos textos de interfaz con Carlos al revisar el lote.
const ACCIONES = [
  ["consulta", "Buscar solicitud"],
  ["pendientes", "Pendientes"],
  ["seguimiento", "Preparar seguimiento"],
];
const OPCION =
  "flex min-h-[44px] items-center rounded-pill border border-borde bg-fondo px-3 py-2 text-[15px] font-medium hover:border-texto transition-transform duration-rapido active:scale-[.97] motion-reduce:active:scale-100 aria-pressed:border-acento aria-pressed:bg-acento aria-pressed:text-sobre-acento";

function CargandoFormulario() {
  return <p role="status" className="text-pequeno text-texto-suave">Cargando formulario…</p>;
}

export function AsistenteOperacion({ children }) {
  const [accion, setAccion] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [aprobaciones, setAprobaciones] = useState({});
  const [seguimientoAbierto, setSeguimientoAbierto] = useState(false);
  const seguimiento = useRef(null);
  const registro = Object.values(aprobaciones);

  function aprobar(borrador, solicitud) {
    const { idSolicitud, texto } = borrador;
    setAprobaciones((actuales) => actuales[idSolicitud] ? actuales : {
      ...actuales,
      [idSolicitud]: { idSolicitud, proyecto: solicitud.proyecto, texto },
    });
    setMensaje(`Aprobación registrada para ${solicitud.proyecto}.`);
    seguimiento.current?.focus();
  }

  function cancelar() {
    setMensaje("Borrador descartado.");
    seguimiento.current?.focus();
  }

  function reiniciar() {
    setAccion(null);
    setAprobaciones({});
    setSeguimientoAbierto(false);
    setMensaje("Demostración reiniciada.");
  }

  return (
    <>
      <div className="mt-space-3 flex flex-wrap gap-space-2" role="group" aria-label="Acciones del asistente">
        {ACCIONES.map(([clave, etiqueta]) => (
          <button
            key={clave}
            ref={clave === "seguimiento" ? seguimiento : undefined}
            type="button"
            className={OPCION}
            aria-pressed={accion === clave}
            aria-controls={`asistente-${clave}`}
            onClick={() => {
              setAccion(clave);
              if (clave === "seguimiento") setSeguimientoAbierto(true);
              setMensaje("");
            }}
          >
            <span aria-hidden="true" className={accion === clave ? "mr-1" : "mr-1 invisible"}>✓</span>
            {etiqueta}
          </button>
        ))}
      </div>
      <div role="status">
        {mensaje && <p className="mt-space-3 text-pequeno font-medium">{mensaje}</p>}
      </div>
      <div id="asistente-consulta" hidden={accion !== "consulta"}>
        {accion === "consulta" && (
          <div className="mt-space-3 border-t border-hairline pt-space-3">
            <Suspense fallback={<CargandoFormulario />}>
              <ConsultaSolicitudes />
            </Suspense>
          </div>
        )}
      </div>
      <div id="asistente-pendientes" hidden={accion !== "pendientes"}>
        {accion === "pendientes" && children}
      </div>
      <div id="asistente-seguimiento" hidden={accion !== "seguimiento"}>
        {seguimientoAbierto && (
          <div className="mt-space-3 border-t border-hairline pt-space-3">
            <Suspense fallback={<CargandoFormulario />}>
              <Seguimiento
                aprobaciones={aprobaciones}
                aprobar={aprobar}
                cancelar={cancelar}
                limpiarMensaje={() => setMensaje("")}
              />
            </Suspense>
          </div>
        )}
      </div>
      {registro.length > 0 && (
        <div className="mt-space-3 border-t border-hairline pt-space-3">
          <h4 className="font-medium">Aprobaciones de la demo</h4>
          <ul className="mt-space-2 space-y-space-2 text-pequeno">
            {registro.map(({ idSolicitud, proyecto, texto }) => (
              <li key={idSolicitud}>
                <details>
                  <summary className="w-fit cursor-pointer py-space-2">
                    {proyecto} <span className="font-mono text-xs text-texto-suave">{idSolicitud}</span>
                  </summary>
                  <p className="whitespace-pre-wrap break-words text-texto-suave">{texto}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-space-2">
        <Boton variante="texto" flecha={false} onClick={reiniciar}>Reiniciar demostración</Boton>
      </div>
    </>
  );
}
