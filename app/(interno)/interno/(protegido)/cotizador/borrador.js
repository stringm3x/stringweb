const CLAVE = "interno-cotizador-v1";

export function borrarBorradorCotizador() {
  try {
    window.sessionStorage.removeItem(CLAVE);
  } catch {
    // El cotizador también funciona en memoria si el navegador bloquea el almacenamiento.
  }
}

export function leerBorradorCotizador(huella, campos, maxPagos) {
  try {
    const texto = window.sessionStorage.getItem(CLAVE);
    if (!texto) return null;
    const borrador = JSON.parse(texto);
    if (borrador?.huella === huella &&
      Number.isInteger(borrador.cantidad) && borrador.cantidad >= 2 && borrador.cantidad <= maxPagos &&
      borrador.entradas && typeof borrador.entradas === "object" && !Array.isArray(borrador.entradas) &&
      Object.entries(borrador.entradas).every(([id, valor]) =>
        campos.has(id) && typeof valor === "string" && valor.length <= 40
      )) {
      return borrador;
    }
  } catch {
    // Si el almacenamiento no está disponible o el borrador se dañó, se empieza de nuevo.
  }
  borrarBorradorCotizador();
  return null;
}

export function guardarBorradorCotizador(huella, entradas, cantidad) {
  try {
    window.sessionStorage.setItem(CLAVE, JSON.stringify({ huella, entradas, cantidad }));
  } catch {
    // Los campos siguen disponibles en memoria.
  }
}
