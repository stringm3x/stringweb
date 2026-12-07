const SOLICITUDES = [
  {
    solicitud: "Confirmar disponibilidad del lote 42",
    proyecto: "Loma Clara",
    responsable: "Sin asignar",
    estado: "Por asignar",
  },
  {
    solicitud: "Agendar visita al departamento muestra",
    proyecto: "Patio Norte",
    responsable: "Ana",
    estado: "Pendiente de respuesta",
  },
  {
    solicitud: "Enviar el plano de la etapa 2",
    proyecto: "Arboleda Sur",
    responsable: "Diego",
    estado: "Atendida",
  },
];

const CAMPOS = [
  { clave: "proyecto", etiqueta: "Proyecto" },
  { clave: "responsable", etiqueta: "Responsable" },
  { clave: "estado", etiqueta: "Estado" },
];

export function EjemploPortada() {
  return (
    <section id="ejemplo" tabIndex={-1} aria-labelledby="ejemplo-titulo" data-theme="noche" className="scroll-mt-24 bg-fondo px-space-4 pb-space-6 text-texto lg:pb-space-7">
      <div className="mx-auto max-w-[1220px] border-t border-hairline pt-space-4 lg:pt-space-5">
        <p id="ejemplo-etiqueta" className="font-mono text-xs text-texto-suave lg:text-[13px]">
          Ejemplo ilustrativo · Datos ficticios
        </p>
        <h2 id="ejemplo-titulo" className="mt-space-2 max-w-[26em] text-[26px] font-semibold leading-[1.1] tracking-[-0.035em] lg:text-[39px]">
          Solicitudes de varios proyectos en una sola vista
        </h2>
        <p className="mt-3 max-w-[690px] text-base leading-[1.4] text-texto-suave lg:text-cuerpo">
          Una desarrolladora inmobiliaria recibe consultas de varios proyectos. Su equipo puede ver quién atiende cada solicitud y cuáles siguen pendientes.
        </p>

        <div className="mt-space-4 rounded-sm border border-hairline bg-superficie">
          <table aria-labelledby="ejemplo-titulo" aria-describedby="ejemplo-etiqueta" className="hidden w-full table-fixed border-collapse text-left md:table">
            <thead className="font-mono text-pequeno text-texto-suave">
              <tr>
                <th scope="col" className="w-[38%] px-5 py-3 font-medium">Solicitud</th>
                {CAMPOS.map(({ clave, etiqueta }) => (
                  <th key={clave} scope="col" className="px-5 py-3 font-medium">{etiqueta}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SOLICITUDES.map((fila) => (
                <tr key={fila.solicitud} className="border-t border-hairline">
                  <th scope="row" className="px-5 py-5 font-semibold">{fila.solicitud}</th>
                  <td className="px-5 py-5 text-texto-suave">{fila.proyecto}</td>
                  <td className="px-5 py-5 text-texto-suave">{fila.responsable}</td>
                  <td className="px-5 py-5">{fila.estado}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul role="list" className="divide-y divide-hairline md:hidden">
            {SOLICITUDES.map((fila) => (
              <li key={fila.solicitud} className="p-space-3">
                <h3 className="font-semibold leading-snug">{fila.solicitud}</h3>
                <dl className="mt-3 space-y-1 text-pequeno">
                  {CAMPOS.map(({ clave, etiqueta }) => (
                    <div key={clave} className="grid grid-cols-[90px_minmax(0,1fr)] gap-2">
                      <dt className="text-texto-suave">{etiqueta}</dt>
                      <dd>{fila[clave]}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
