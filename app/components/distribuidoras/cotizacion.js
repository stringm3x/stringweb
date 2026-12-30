// TODO(textos): revisar la situación ilustrativa y los textos del recorrido con Carlos.
export const PARTIDAS = [
  { id: "cinta", nombre: "Cinta de empaque", unidad: "cajas", solicitadas: 12, disponibles: 20 },
  { id: "etiquetas", nombre: "Etiquetas para cajas", unidad: "paquetes", solicitadas: 6, disponibles: 10 },
];

export const PASOS = {
  solicitud: {
    titulo: "Solicitud",
    estado: "Solicitud recibida",
    responsable: "Ventas",
    detalle: "Un cliente pide una cotización de material de empaque. Ventas tiene pendiente preparar el borrador.",
    accion: "preparar",
    etiqueta: "Preparar borrador",
    siguiente: "borrador",
  },
  borrador: {
    titulo: "Preparación",
    estado: "Cotización en borrador",
    responsable: "Ventas",
    detalle: "Ventas reúne las partidas y cantidades solicitadas para que el responsable comercial las revise.",
    accion: "turnar",
    etiqueta: "Pasar a revisión",
    siguiente: "revision",
  },
  revision: {
    titulo: "Revisión",
    estado: "En revisión",
    responsable: "Responsable comercial",
    detalle: "El responsable compara lo que pidió el cliente con las existencias del ejemplo.",
    accion: "aprobar",
    etiqueta: "Aprobar cotización",
    siguiente: "aprobada",
  },
  aprobada: {
    titulo: "Seguimiento",
    estado: "Cotización de ejemplo aprobada",
    responsable: "Ventas",
    detalle: "La aprobación quedó registrada en la demo. El siguiente paso de ventas sería dar seguimiento a la cotización.",
    accion: "reiniciar",
    etiqueta: "Reiniciar recorrido",
  },
};

export const INICIO_COTIZACION = { fase: "solicitud", revisadas: [] };

export function puedeAprobar(estado, partidas = PARTIDAS) {
  return estado.fase === "revision" && partidas.length > 0 && partidas.every(({ id, solicitadas, disponibles }) =>
    estado.revisadas.includes(id) && disponibles >= solicitadas,
  );
}

export function reducirCotizacion(estado, accion) {
  if (accion.tipo === "reiniciar") return INICIO_COTIZACION;

  if (accion.tipo === "revisar") {
    if (estado.fase !== "revision" || !PARTIDAS.some(({ id }) => id === accion.id)) return estado;

    const revisadas = new Set(estado.revisadas);
    if (accion.revisada) revisadas.add(accion.id);
    else revisadas.delete(accion.id);
    return { ...estado, revisadas: [...revisadas] };
  }

  const paso = PASOS[estado.fase];
  if (accion.tipo !== paso.accion) return estado;
  if (accion.tipo === "aprobar" && !puedeAprobar(estado)) return estado;
  return { ...estado, fase: paso.siguiente };
}
