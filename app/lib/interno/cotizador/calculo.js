import "server-only";

const LIMITES_SUPUESTOS = {
  remuneracion: {},
  gastosFijos: {},
  capacidad: { min: 1n },
  reserva: {},
  margen: { max: 9999n },
  iva: { max: 10000n },
  multiplo: { min: 1n },
};

export const ENTREGABLES = [
  ["diagnostico", "Diagnóstico"],
  ["boceto", "Boceto"],
  ["desarrollo", "Desarrollo"],
  ["integraciones", "Integraciones"],
  ["seguridad", "Seguridad"],
  ["pruebas", "Pruebas"],
  ["capacitacion", "Capacitación"],
  ["garantia", "Garantía"],
];

const DOS_PAGOS = [5000n, 5000n];
const TRES_PAGOS = [4000n, 3000n, 3000n];

export const NIVELES = [
  { id: "responde", nombre: "Responde", pagos: DOS_PAGOS },
  { id: "organiza", nombre: "Organiza", pagos: DOS_PAGOS },
  { id: "automatiza", nombre: "Automatiza", pagos: TRES_PAGOS },
  { id: "controla", nombre: "Controla", pagos: TRES_PAGOS },
  { id: "empresa", nombre: "Empresa" },
];

export const MAX_PARCIALIDADES = 12;
const CIEN_POR_CIENTO = 10000n;
const ENTERO = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const moneda = (centavos) => {
  const entero = ENTERO.format(centavos / 100n);
  const fraccion = centavos % 100n;
  return fraccion ? `${entero}.${String(fraccion).padStart(2, "0")}` : entero;
};

const sumar = (valores) => valores.reduce((total, valor) => total + valor, 0n);
const redondear = (numerador, divisor) => (numerador + divisor / 2n) / divisor;
const redondearArriba = (numerador, divisor) => (numerador + divisor - 1n) / divisor;

// Importes en centavos, horas en centésimas y porcentajes en puntos básicos.
function decimal(valor) {
  const texto = typeof valor === "string" ? valor.trim() : "";
  if (!/^(?:\d{1,9}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{1,2})?$/.test(texto)) return null;
  const [entero, fraccion = ""] = texto.replaceAll(",", "").split(".");
  return BigInt(entero) * 100n + BigInt(fraccion.padEnd(2, "0"));
}

const costoPorHora = (costoMensual, capacidad) => moneda(redondear(costoMensual * 100n, capacidad));

function errorDecimal(numero, { min = 0n, max } = {}) {
  if (numero === null) return "Captura un número válido con hasta dos decimales.";
  if (numero < min) return "Captura un valor mayor que cero.";
  if (max !== undefined && numero > max) {
    return max === CIEN_POR_CIENTO ? "Usa un porcentaje de hasta 100%." : "Usa un porcentaje menor que 100%.";
  }
  return null;
}

export function leerSupuestosCotizador(configuracion = process.env.COTIZADOR_SUPUESTOS) {
  let datos;
  try {
    datos = JSON.parse(configuracion);
  } catch {
    return null;
  }
  const entradas = Object.entries(LIMITES_SUPUESTOS).map(([campo, limites]) => ({
    campo, valor: datos?.[campo], limites,
  }));
  if (entradas.some(({ valor, limites }) => errorDecimal(decimal(valor), limites))) return null;
  return Object.fromEntries(entradas.map(({ campo, valor }) => [campo, valor]));
}

export function costoHoraInicial(supuestos) {
  return costoPorHora(decimal(supuestos.remuneracion) + decimal(supuestos.gastosFijos), decimal(supuestos.capacidad));
}

export function cotizar(formulario) {
  if (!(formulario instanceof FormData)) return { errores: { alcance: "Captura los datos de la cotización." } };
  const errores = {};
  function leer(campo, { opcional = false, min = 0n, max, valor = formulario.get(campo) } = {}) {
    if (opcional && (valor === null || (typeof valor === "string" && !valor.trim()))) return 0n;
    const numero = decimal(valor);
    const error = errorDecimal(numero, { min, max });
    if (error) errores[campo] = error;
    return numero ?? 0n;
  }

  const remuneracion = leer("remuneracion", LIMITES_SUPUESTOS.remuneracion);
  const gastosFijos = leer("gastosFijos", LIMITES_SUPUESTOS.gastosFijos);
  const capacidad = leer("capacidad", LIMITES_SUPUESTOS.capacidad);
  const reserva = leer("reserva", LIMITES_SUPUESTOS.reserva);
  const margen = leer("margen", LIMITES_SUPUESTOS.margen);
  const iva = leer("iva", LIMITES_SUPUESTOS.iva);
  const multiplo = leer("multiplo", LIMITES_SUPUESTOS.multiplo);
  const horas = sumar(ENTREGABLES.map(([id]) => leer(`horas-${id}`, { opcional: true })));
  const directos = sumar(ENTREGABLES.map(([id]) => leer(`directos-${id}`, { opcional: true })));
  const herramientas = leer("herramientas", { opcional: true });
  const recurrentes = leer("recurrentes", { opcional: true });
  const mantenimiento = leer("mantenimiento", { opcional: true });

  const nivel = NIVELES.find(({ id }) => id === formulario.get("nivel"));
  if (!nivel) errores.nivel = "Elige un nivel de STRING.";
  const forma = formulario.get("forma");
  if (forma !== "completo" && forma !== "parcialidades") errores.forma = "Elige una forma de pago.";

  let porcentajes = forma === "completo" ? [CIEN_POR_CIENTO] : nivel?.pagos;
  if (forma === "parcialidades" && nivel?.id === "empresa") {
    const valores = formulario.getAll("parcialidad");
    if (valores.length < 2 || valores.length > MAX_PARCIALIDADES) {
      errores.pagos = `Captura de 2 a ${MAX_PARCIALIDADES} pagos.`;
    } else {
      porcentajes = valores.map((valor, i) => leer(`parcialidad-${i}`, { min: 1n, max: CIEN_POR_CIENTO, valor }));
      if (sumar(porcentajes) !== CIEN_POR_CIENTO) errores.pagos = "Los porcentajes deben sumar 100%.";
    }
  }
  if (Object.keys(errores).length) return { errores };

  // Se conserva la fracción del costo por hora hasta el redondeo final.
  const costoMensual = remuneracion + gastosFijos;
  const costoBase = horas * costoMensual + (directos + herramientas) * capacidad;
  if (costoBase === 0n) return { errores: { alcance: "El costo del proyecto debe ser mayor que cero." } };

  const conReserva = costoBase * (CIEN_POR_CIENTO + reserva);
  const divisorVenta = capacidad * (CIEN_POR_CIENTO - margen);
  const conIva = conReserva * (CIEN_POR_CIENTO + iva);
  const divisorConIva = divisorVenta * CIEN_POR_CIENTO;
  const total = redondearArriba(conIva, divisorConIva * multiplo) * multiplo;
  const subtotal = redondear(total * CIEN_POR_CIENTO, CIEN_POR_CIENTO + iva);

  // Redondear los acumulados permite que las parcialidades sumen el total exacto.
  let acumulado = 0n;
  let pagado = 0n;
  const pagos = porcentajes.map((porcentaje) => {
    acumulado += porcentaje;
    const hastaAhora = redondear(total * acumulado, CIEN_POR_CIENTO);
    const monto = hastaAhora - pagado;
    pagado = hastaAhora;
    return { porcentaje: Number(porcentaje) / 100, monto };
  });
  if (pagos.some(({ monto }) => monto === 0n)) {
    return { errores: { pagos: "Algún pago queda en cero. Ajusta los porcentajes, el múltiplo o la forma de pago." } };
  }

  return {
    resultado: {
      costoHora: costoPorHora(costoMensual, capacidad),
      manoDeObra: moneda(redondear(horas * costoMensual, capacidad)),
      gastosDirectos: moneda(directos + herramientas),
      costoBase: moneda(redondear(costoBase, capacidad)),
      reserva: moneda(redondear(costoBase * reserva, capacidad * CIEN_POR_CIENTO)),
      ventaObjetivo: moneda(redondear(conReserva, divisorVenta)),
      subtotal: moneda(subtotal),
      iva: moneda(total - subtotal),
      total: moneda(total),
      pagos: pagos.map(({ porcentaje, monto }) => ({ porcentaje, monto: moneda(monto) })),
      recurrentes: moneda(recurrentes),
      mantenimiento: moneda(mantenimiento),
    },
  };
}
