// TODO(textos): revisar los datos ficticios y las frases del recorrido.
export const PROSPECTOS = {
  ana: "Ana · Prospecto de ejemplo",
  luis: "Luis · Prospecto de ejemplo",
};

export const INMUEBLES = {
  "lote-12": { nombre: "Lote 12", desarrollo: "Paseo del Olmo", ficha: "Terreno en la primera etapa" },
  "depto-204": { nombre: "Departamento 204", desarrollo: "Patio de Fresnos", ficha: "Departamento muestra, torre A" },
  "casa-08": { nombre: "Casa 08", desarrollo: "Paseo del Olmo", ficha: "Casa muestra en la segunda etapa" },
};

export const ASESORES = { elena: "Elena", marco: "Marco" };

export const HORARIOS = {
  martes: "Martes de ejemplo · 10:00 h",
  jueves: "Jueves de ejemplo · 16:00 h",
};

export const PASOS = {
  solicitud: { estado: "Por registrar", accion: "registrar", etiqueta: "Registrar solicitud" },
  asignacion: { estado: "Pendiente de asignación", accion: "asignar", etiqueta: "Asignar asesor" },
  visita: { estado: "Pendiente de programar visita", accion: "programar", etiqueta: "Programar visita simulada" },
  seguimiento: { estado: "Seguimiento pendiente", accion: "atender", etiqueta: "Registrar atención simulada" },
  atendido: { estado: "Seguimiento atendido" },
};

export const INICIO_VISITA = { fase: "solicitud" };

export function reducirVisita(estado, accion) {
  if (accion.tipo === "reiniciar") return INICIO_VISITA;
  if (accion.tipo !== PASOS[estado.fase].accion) return estado;

  switch (accion.tipo) {
    case "registrar":
      if (!Object.hasOwn(PROSPECTOS, accion.prospecto) || !Object.hasOwn(INMUEBLES, accion.inmueble)) return estado;
      return { fase: "asignacion", prospecto: accion.prospecto, inmueble: accion.inmueble };
    case "asignar":
      if (!Object.hasOwn(ASESORES, accion.asesor)) return estado;
      return { ...estado, fase: "visita", asesor: accion.asesor };
    case "programar":
      if (!Object.hasOwn(HORARIOS, accion.horario)) return estado;
      return { ...estado, fase: "seguimiento", horario: accion.horario };
    case "atender":
      return { ...estado, fase: "atendido" };
    default:
      return estado;
  }
}
