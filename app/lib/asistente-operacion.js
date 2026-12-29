// Datos ficticios compartidos por el panel y las herramientas de la demostración.
export const SIN_ASIGNAR = "Sin asignar";
export const CAMPOS_CONSULTA = {
  id: "Identificador",
  proyecto: "Proyecto",
  estado: "Estado",
  responsable: "Responsable",
};

/**
 * @typedef {Readonly<{
 *   id: string,
 *   solicitud: string,
 *   proyecto: string,
 *   responsable: string | null,
 *   estado: "Por asignar" | "Pendiente de respuesta" | "Atendida"
 * }>} Solicitud
 * @typedef {keyof typeof CAMPOS_CONSULTA} CampoConsulta
 * @typedef {{idSolicitud: string, texto: string}} Borrador
 * @typedef {{ok: true, solicitudes: Solicitud[]} |
 *   {ok: false, error: "campo" | "valor" | "sin-resultados"}} ResultadoConsulta
 */

/** @type {readonly Solicitud[]} */
export const SOLICITUDES = [
  {
    id: "SOL-01",
    solicitud: "Confirmar disponibilidad del lote 42",
    proyecto: "Loma Clara",
    responsable: null,
    estado: "Por asignar",
  },
  {
    id: "SOL-02",
    solicitud: "Agendar visita al departamento muestra",
    proyecto: "Patio Norte",
    responsable: "Ana",
    estado: "Pendiente de respuesta",
  },
  {
    id: "SOL-03",
    solicitud: "Enviar el plano de la etapa 2",
    proyecto: "Arboleda Sur",
    responsable: "Diego",
    estado: "Atendida",
  },
];

/** @param {string} texto */
const normalizar = (texto) => texto.trim().toLocaleLowerCase("es-MX");

/**
 * Busca un valor completo en un solo campo.
 * @param {CampoConsulta} campo
 * @param {string} valor
 * @param {readonly Solicitud[]} [solicitudes]
 * @returns {ResultadoConsulta}
 */
export function consultarSolicitudes(campo, valor, solicitudes = SOLICITUDES) {
  if (!Object.hasOwn(CAMPOS_CONSULTA, campo)) return { ok: false, error: "campo" };
  if (typeof valor !== "string" || !valor.trim()) return { ok: false, error: "valor" };

  const termino = normalizar(valor);
  const coincidencias = solicitudes.filter(
    (solicitud) => normalizar(solicitud[campo] ?? SIN_ASIGNAR) === termino,
  );
  return coincidencias.length
    ? { ok: true, solicitudes: coincidencias }
    : { ok: false, error: "sin-resultados" };
}

/**
 * @param {readonly Solicitud[]} [solicitudes]
 * @returns {Solicitud[]}
 */
export function detectarPendientes(solicitudes = SOLICITUDES) {
  return solicitudes.filter(({ estado, responsable }) =>
    estado !== "Atendida" && (estado === "Pendiente de respuesta" || responsable === null),
  );
}

/**
 * @param {string} id
 * @param {readonly Solicitud[]} [solicitudes]
 * @returns {Borrador | null}
 */
export function prepararBorrador(id, solicitudes = SOLICITUDES) {
  const solicitud = solicitudes.find((fila) => fila.id === id);
  if (!solicitud) return null;

  // TODO(textos): validar la plantilla de seguimiento al revisar el lote.
  return {
    idSolicitud: solicitud.id,
    texto: `Hola. ¿Me pueden compartir el estado de la solicitud «${solicitud.solicitud}» de ${solicitud.proyecto}? Gracias.`,
  };
}
