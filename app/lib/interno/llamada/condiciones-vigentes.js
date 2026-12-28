import "server-only";
import { HORARIO_SOPORTE, PLAZO_RESOLUCION } from "../../condiciones-comerciales";
import { CONTENIDO_DIAGNOSTICO as CONTENIDO_BASE } from "../diagnostico/contenido";
import { NICHOS as NICHOS_BASE } from "./nichos";

const { RESUMEN } = CONTENIDO_BASE;

// Las plantillas vigentes se incorporan al preparar los props del servidor.
export const CONTENIDO_DIAGNOSTICO = {
  ...CONTENIDO_BASE,
  RESUMEN: {
    ...RESUMEN,
    general: {
      ...RESUMEN.general,
      precioEmpresa:
        "Por el tamaño, lo cotizo a tu medida después de mapear tus procesos. La propuesta detalla la continuidad opcional y sus gastos de operación.",
      precio:
        "Arranca desde [desde] con IVA incluido. La continuidad es opcional, desde [continuidad] MXN al mes con IVA incluido.",
    },
    datos: {
      ...RESUMEN.datos,
      continuidad: "Continuidad opcional: [nombre], desde [desde] MXN al mes con IVA incluido",
    },
  },
};

const VERIFICAR_TARJETA = "Si el cliente prefiere pagar a meses, verifica primero la modalidad y las condiciones de la tarjeta.";
const OBJECIONES = {
  academias: { "Es mucho para una academia": { nota: VERIFICAR_TARJETA } },
  b2b: {
    "Es mucho dinero ahorita": { nota: VERIFICAR_TARJETA },
    "¿Y si se cae el sistema y no puedo surtir?": {
      respuesta: `Si una falla crítica te impide surtir, le damos atención inicial prioritaria dentro de un día hábil. ${PLAZO_RESOLUCION}`,
      nota: HORARIO_SOPORTE,
    },
  },
  tiendas: { "Es mucho para una tienda": { nota: VERIFICAR_TARJETA } },
};

export const NICHOS = NICHOS_BASE.map((nicho) => {
  const cambios = OBJECIONES[nicho.id];
  if (!cambios) return nicho;

  return {
    ...nicho,
    objeciones: nicho.objeciones.map((objecion) => ({ ...objecion, ...cambios[objecion.dice] })),
  };
});
