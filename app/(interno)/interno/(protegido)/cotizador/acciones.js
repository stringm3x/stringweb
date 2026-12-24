"use server";

import { exigirCarlos } from "@/app/lib/interno/exigirCarlos";
import { cotizar, leerSupuestosCotizador } from "@/app/lib/interno/cotizador/calculo";

export async function calcularCotizacion(_anterior, formulario) {
  await exigirCarlos();
  if (!leerSupuestosCotizador()) {
    return { errores: { alcance: "La cotización no está disponible en este momento." } };
  }
  return cotizar(formulario);
}
