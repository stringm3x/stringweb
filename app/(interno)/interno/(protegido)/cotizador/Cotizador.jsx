"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Boton } from "@/app/components/ui/Boton";
import { Campo, MensajeError } from "@/app/components/ui/Campo";
import { useCaptura } from "../Captura";
import { Confirmar } from "../diagnostico/Confirmar";
import { Elecciones } from "../diagnostico/piezas";
import { borrarBorradorCotizador, guardarBorradorCotizador, leerBorradorCotizador } from "./borrador";
import { Resultado } from "./Resultado";
import { useSesionCotizador } from "./useSesionCotizador";

const SUPUESTOS_CAMPO = [
  ["remuneracion", "Remuneración mensual (MXN)"],
  ["gastosFijos", "Provisión mensual de gastos fijos (MXN)"],
  ["capacidad", "Horas facturables al mes"],
  ["reserva", "Reserva sobre costo (%)"],
  ["margen", "Margen sobre venta sin IVA (%)"],
  ["iva", "Tasa de IVA para el cálculo (%)"],
  ["multiplo", "Redondeo hacia arriba (MXN)"],
];

const DESCARTAR = {
  pregunta: "¿Descartar el borrador y volver a los valores iniciales?",
  cancelar: "Conservar borrador",
  borrar: "Descartar borrador",
};

function cambiosDe(entradas, iniciales) {
  return Object.fromEntries(Object.entries(entradas).filter(([id, valor]) => valor !== (iniciales[id] ?? "")));
}

const PANEL = "min-w-0 rounded-md border border-borde p-space-4";
const TITULO = "text-[20px] font-semibold tracking-tight";
const SELECT =
  "min-h-[48px] w-full rounded-[12px] border bg-fondo px-4 text-[16px] text-texto focus:border-acento focus:shadow-[0_0_0_3px_rgb(var(--acento)/0.22)] focus-visible:outline-none";

export function Cotizador({ calcular, huella, supuestos, costoHoraInicial, entregables, niveles, maxParcialidades }) {
  const [estado, enviar, pendiente] = useActionState(calcular, {});
  const [iniciales] = useState(() => ({ ...supuestos, nivel: niveles[0].id, forma: "parcialidades" }));
  const [borrador, setBorrador] = useState(null);
  const [vista, setVista] = useState("inicial");
  const [confirmando, setConfirmando] = useState(false);
  const [aviso, setAviso] = useState("");
  const autorizado = useSesionCotizador(huella);
  const { entradas, cantidad } = borrador ?? { entradas: iniciales, cantidad: 2 };
  const hayCambios = cantidad !== 2 || Object.keys(cambiosDe(entradas, iniciales)).length > 0;
  const { setHayDatos } = useCaptura();
  const errorRef = useRef(null);
  const resultadoRef = useRef(null);
  const vigente = vista === "calculado" && !pendiente;
  const errores = vigente ? estado.errores : undefined;
  const resultado = vigente ? estado.resultado : undefined;
  const nivel = niveles.find(({ id }) => id === entradas.nivel);
  const pagoCompleto = entradas.forma === "completo";
  const costoHora = resultado?.costoHora ?? (
    entradas.remuneracion === supuestos.remuneracion &&
    entradas.gastosFijos === supuestos.gastosFijos &&
    entradas.capacidad === supuestos.capacidad ? costoHoraInicial : null
  );

  useEffect(() => {
    const campos = new Set([
      ...Object.keys(iniciales), "herramientas", "recurrentes", "mantenimiento",
      ...entregables.flatMap(([id]) => [`horas-${id}`, `directos-${id}`]),
      ...Array.from({ length: maxParcialidades }, (_, i) => `parcialidad-${i}`),
    ]);
    const guardado = leerBorradorCotizador(huella, campos, maxParcialidades);
    const restauradas = { ...iniciales, ...guardado?.entradas };
    if (guardado &&
      niveles.some(({ id }) => id === restauradas.nivel) &&
      ["parcialidades", "completo"].includes(restauradas.forma)) {
      setBorrador({ entradas: restauradas, cantidad: guardado.cantidad });
      setVista("editado");
      setAviso("Recuperaste el borrador de esta pestaña.");
      return;
    }
    if (guardado) borrarBorradorCotizador();
    setBorrador({ entradas: iniciales, cantidad: 2 });
  }, [entregables, huella, iniciales, maxParcialidades, niveles]);

  useEffect(() => {
    setHayDatos(autorizado && hayCambios);
    return () => setHayDatos(false);
  }, [autorizado, hayCambios, setHayDatos]);

  useEffect(() => {
    if (errores) errorRef.current?.focus();
    if (resultado) resultadoRef.current?.focus();
  }, [errores, resultado]);

  function actualizar(siguientes, totalPagos) {
    const cambios = cambiosDe(siguientes, iniciales);
    if (totalPagos !== 2 || Object.keys(cambios).length) guardarBorradorCotizador(huella, cambios, totalPagos);
    else borrarBorradorCotizador();
    setBorrador({ entradas: siguientes, cantidad: totalPagos });
    setVista("editado");
    setAviso("");
  }

  function cambiar(campo, valor) {
    actualizar({ ...entradas, [campo]: valor }, cantidad);
  }

  function ajustarPagos(delta) {
    const siguientes = { ...entradas };
    if (delta < 0) delete siguientes[`parcialidad-${cantidad - 1}`];
    actualizar(siguientes, cantidad + delta);
  }

  function descartar() {
    borrarBorradorCotizador();
    setBorrador({ entradas: iniciales, cantidad: 2 });
    setVista("inicial");
    setAviso("Borrador descartado.");
    setConfirmando(false);
  }

  function campoNumero(id, etiqueta, nombre = id, etiquetaAccesible) {
    return (
      <Campo
        key={id}
        id={id}
        name={nombre}
        etiqueta={etiqueta}
        aria-label={etiquetaAccesible}
        inputMode="decimal"
        autoComplete="off"
        maxLength={40}
        placeholder="0"
        className="!font-mono"
        value={entradas[id] ?? ""}
        error={errores?.[id]}
        onChange={(evento) => cambiar(id, evento.target.value)}
      />
    );
  }

  if (!autorizado) return null;

  return (
    <div id="cotizador" className="flex flex-col gap-space-5">
      <div className="flex flex-col gap-space-2">
        <h1 className="text-subtitulo">Cotizador de STRING</h1>
        <p className="text-cuerpo text-texto-suave">Uso interno · MXN. El borrador se guarda en esta pestaña durante la sesión.</p>
      </div>

      <form
        action={enviar}
        onSubmit={() => setVista("calculado")}
        className="grid items-start gap-space-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"
      >
        <fieldset disabled={pendiente || !borrador} className="flex min-w-0 flex-col gap-space-4">
          <legend className="sr-only">Datos de la cotización</legend>

          <section aria-labelledby="supuestos-titulo" className={PANEL}>
            <h2 id="supuestos-titulo" className={TITULO}>Supuestos de costo y precio</h2>
            <p className="mt-space-2 text-pequeno text-texto-suave">
              Para estimar el costo interno por hora, divide la remuneración y la provisión de gastos fijos entre las horas facturables.
              La provisión es una estimación editable.
            </p>
            <p className="mb-space-4 mt-space-3 text-pequeno text-texto">
              Costo interno por hora{" "}
              <strong className="break-words font-mono">{costoHora ?? "Por calcular"}</strong>
            </p>
            <div className="grid grid-cols-2 gap-space-3 md:grid-cols-3">
              {SUPUESTOS_CAMPO.map(([id, etiqueta]) => campoNumero(id, etiqueta))}
            </div>
            <p className="mt-space-3 text-pequeno text-texto-suave">
              La reserva se suma al costo base. El margen se mide sobre el precio de venta antes de IVA.
            </p>
          </section>

          <section aria-labelledby="alcance-titulo" className={PANEL}>
            <h2 id="alcance-titulo" className={`${TITULO} mb-space-3`}>Entregables</h2>
            {entregables.map(([id, nombre]) => (
              <fieldset key={id} className="grid min-w-0 grid-cols-2 gap-space-3 border-b border-borde pb-space-3">
                <legend className="pt-space-3 text-[16px] font-semibold">{nombre}</legend>
                {campoNumero(`horas-${id}`, "Horas", undefined, `Horas de ${nombre}`)}
                {campoNumero(`directos-${id}`, "Gastos directos (MXN)", undefined, `Gastos directos de ${nombre} (MXN)`)}
              </fieldset>
            ))}
            <div className="mt-space-4">
              {campoNumero("herramientas", "Herramientas opcionales del proyecto (MXN)")}
              <p className="mt-space-2 text-pequeno text-texto-suave">
                Anota aquí herramientas como Claude Max solo si las necesita el proyecto.
              </p>
            </div>
            <MensajeError id="alcance-error">{errores?.alcance}</MensajeError>
          </section>

          <section aria-labelledby="mensuales-titulo" className={PANEL}>
            <h2 id="mensuales-titulo" className={TITULO}>Gastos mensuales del cliente</h2>
            <p className="mb-space-4 mt-space-2 text-pequeno text-texto-suave">
              Anota los gastos recurrentes y el mantenimiento opcional con IVA cuando corresponda. Van aparte de la inversión del proyecto.
            </p>
            <div className="grid gap-space-3 sm:grid-cols-2">
              {campoNumero("recurrentes", "Gastos recurrentes del cliente (MXN)")}
              {campoNumero("mantenimiento", "Mantenimiento opcional (MXN)")}
            </div>
          </section>

          <section aria-labelledby="pagos-titulo" className={`${PANEL} flex flex-col gap-space-3`}>
            <h2 id="pagos-titulo" className={TITULO}>Pagos</h2>
            <label htmlFor="nivel" className="text-[14px] font-medium">Nivel</label>
            <select
              id="nivel"
              name="nivel"
              value={entradas.nivel}
              onChange={(evento) => cambiar("nivel", evento.target.value)}
              aria-invalid={!!errores?.nivel}
              aria-describedby={errores?.nivel ? "nivel-error" : undefined}
              className={`${SELECT} ${errores?.nivel ? "border-alerta" : "border-borde hover:border-borde-hover"}`}
            >
              {niveles.map(({ id, nombre }) => <option key={id} value={id}>{nombre}</option>)}
            </select>
            <MensajeError id="nivel-error">{errores?.nivel}</MensajeError>

            <Elecciones
              nombre="forma-visible"
              legenda="Forma de pago"
              opciones={["Parcialidades", "Pago completo al inicio"]}
              valor={pagoCompleto ? "Pago completo al inicio" : "Parcialidades"}
              onCambiar={(valor) => cambiar("forma", valor === "Parcialidades" ? "parcialidades" : "completo")}
            />
            <input type="hidden" name="forma" value={entradas.forma} />
            <MensajeError id="forma-error">{errores?.forma}</MensajeError>

            {!pagoCompleto && nivel.porcentajes && (
              <p className="font-mono text-pequeno text-texto-suave">{nivel.porcentajes.map((p) => `${p}%`).join(" / ")}</p>
            )}
            {!pagoCompleto && nivel.id === "empresa" && (
              <>
                <div className="grid grid-cols-2 gap-space-3">
                  {Array.from({ length: cantidad }, (_, i) => campoNumero(`parcialidad-${i}`, `Pago ${i + 1} (%)`, "parcialidad"))}
                </div>
                <div className="flex flex-wrap gap-x-space-4">
                  <Boton variante="texto" flecha={false} disabled={cantidad >= maxParcialidades} onClick={() => ajustarPagos(1)}>
                    Añadir pago
                  </Boton>
                  <Boton variante="texto" flecha={false} disabled={cantidad <= 2} onClick={() => ajustarPagos(-1)}>
                    Quitar último pago
                  </Boton>
                </div>
              </>
            )}
            <MensajeError id="pagos-error">{errores?.pagos}</MensajeError>
          </section>

          <div className="flex flex-wrap items-center gap-x-space-4 gap-y-space-2">
            <Boton type="submit" estado={pendiente ? "cargando" : "reposo"}>
              Calcular cotización
            </Boton>
            <Boton variante="secundario" disabled={!hayCambios || pendiente} onClick={() => setConfirmando(true)}>
              Descartar borrador
            </Boton>
          </div>
          <p role="status" className="text-pequeno text-texto-suave">{aviso}</p>
          {errores && (
            <p ref={errorRef} tabIndex={-1} className="rounded-md border border-alerta p-space-3 text-pequeno text-alerta">
              Revisa los campos marcados y vuelve a calcular.
            </p>
          )}
        </fieldset>

        <Resultado resultado={resultado} pendiente={pendiente} editado={vista === "editado"} resultadoRef={resultadoRef} />
      </form>
      <Confirmar
        abierto={confirmando}
        textos={DESCARTAR}
        onCancelar={() => setConfirmando(false)}
        onConfirmar={descartar}
      />
    </div>
  );
}
