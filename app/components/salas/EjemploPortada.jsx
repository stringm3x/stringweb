import { AsistenteOperacion } from "@/app/components/salas/AsistenteOperacion";
import { CAMPOS_CONSULTA, SOLICITUDES, SIN_ASIGNAR, detectarPendientes } from "@/app/lib/asistente-operacion";

const CAMPOS = ["proyecto", "responsable", "estado"];

export function EjemploPortada() {
  const pendientes = detectarPendientes();
  const porRevisar = new Set(pendientes.map(({ id }) => id));
  const cantidad = pendientes.length;

  return (
    <section id="ejemplo" tabIndex={-1} aria-labelledby="ejemplo-titulo" data-theme="noche" className="scroll-mt-24 bg-fondo px-space-4 pb-space-6 text-texto lg:pb-space-7">
      <div className="mx-auto max-w-[1220px] border-t border-hairline pt-space-4 lg:pt-space-5">
        <p id="ejemplo-etiqueta" className="font-mono text-xs text-texto-suave lg:text-[13px]">
          Demostración simulada · Datos ficticios
        </p>
        <h2 id="ejemplo-titulo" className="mt-space-2 max-w-[26em] text-[26px] font-semibold leading-[1.1] tracking-[-0.035em] lg:text-[39px]">
          Solicitudes de varios proyectos en una sola vista
        </h2>
        <p className="mt-3 max-w-[690px] text-base leading-[1.4] text-texto-suave lg:text-cuerpo">
          Una desarrolladora inmobiliaria recibe consultas de varios proyectos. Su equipo puede ver quién atiende cada solicitud y cuáles siguen pendientes.
        </p>

        <div className="mt-space-4 grid rounded-sm border border-hairline bg-superficie xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] [&:has(#asistente-pendientes:not([hidden]))_[data-revisar]]:bg-acento/[.06]">
          <div className="min-w-0">
            <table aria-labelledby="ejemplo-titulo" aria-describedby="ejemplo-etiqueta" className="hidden w-full table-fixed border-collapse text-left md:table">
              <thead className="font-mono text-pequeno text-texto-suave">
                <tr>
                  <th scope="col" className="w-2/5 px-5 py-3 font-medium">Solicitud</th>
                  {CAMPOS.map((clave) => (
                    <th key={clave} scope="col" className="px-5 py-3 font-medium">{CAMPOS_CONSULTA[clave]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SOLICITUDES.map((fila) => (
                  <tr key={fila.id} data-revisar={porRevisar.has(fila.id) ? "" : undefined} className="border-t border-hairline">
                    <th scope="row" className="px-5 py-5 font-semibold">
                      <span className="mb-space-1 block font-mono text-pequeno font-normal text-texto-suave">{fila.id}</span>
                      {fila.solicitud}
                    </th>
                    <td className="px-5 py-5 text-texto-suave">{fila.proyecto}</td>
                    <td className="px-5 py-5 text-texto-suave">{fila.responsable ?? SIN_ASIGNAR}</td>
                    <td className="px-5 py-5">{fila.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul role="list" className="divide-y divide-hairline md:hidden">
              {SOLICITUDES.map((fila) => (
                <li key={fila.id} data-revisar={porRevisar.has(fila.id) ? "" : undefined} className="p-space-3">
                  <p className="mb-space-1 font-mono text-pequeno text-texto-suave">{fila.id}</p>
                  <h3 className="font-semibold leading-snug">{fila.solicitud}</h3>
                  <dl className="mt-3 space-y-1 text-pequeno">
                    {CAMPOS.map((clave) => (
                      <div key={clave} className="grid grid-cols-[90px_minmax(0,1fr)] gap-2">
                        <dt className="text-texto-suave">{CAMPOS_CONSULTA[clave]}</dt>
                        <dd>{fila[clave] ?? SIN_ASIGNAR}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </div>
          <section
            aria-labelledby="asistente-operacion-titulo"
            aria-describedby="ejemplo-etiqueta asistente-alcance"
            className="min-w-0 border-t border-hairline p-space-3 sm:p-space-4 xl:border-l xl:border-t-0"
          >
            <h3 id="asistente-operacion-titulo" className="text-lg font-semibold">Asistente de operación</h3>
            <p id="asistente-alcance" className="mt-space-1 text-pequeno text-texto-suave">
              Esta demostración usa reglas predefinidas. Funciona sin modelos de IA y sin acciones reales.
            </p>
            <p className="mt-space-2 text-pequeno">
              <span className="font-mono text-acento">{cantidad}</span>{" "}
              {cantidad === 1 ? "solicitud requiere atención." : "solicitudes requieren atención."}
            </p>
            <AsistenteOperacion>
              <ul aria-label="Solicitudes que requieren atención" className="mt-space-3 space-y-space-3 border-t border-hairline pt-space-3">
                {pendientes.map((fila) => (
                  <li key={fila.id}>
                    <p className="flex flex-wrap items-baseline gap-x-2 font-medium">
                      {fila.proyecto} <span className="font-mono text-xs text-texto-suave">{fila.id}</span>
                    </p>
                    <p className="text-pequeno text-texto-suave">
                      {fila.responsable === null ? "Falta asignar responsable" : `${fila.estado} · ${fila.responsable}`}
                    </p>
                  </li>
                ))}
              </ul>
            </AsistenteOperacion>
          </section>
        </div>
      </div>
    </section>
  );
}
