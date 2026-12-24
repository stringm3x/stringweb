import { exigirCarlos } from "@/app/lib/interno/exigirCarlos";
import {
  costoHoraInicial,
  ENTREGABLES,
  MAX_PARCIALIDADES,
  NIVELES,
  leerSupuestosCotizador,
} from "@/app/lib/interno/cotizador/calculo";
import { huellaBorrador } from "@/app/lib/interno/cotizador/huella-borrador";
import { calcularCotizacion } from "./acciones";
import { Cotizador } from "./Cotizador";

export const metadata = { title: "Cotizador" };

export default async function CotizadorPage() {
  const { supabase } = await exigirCarlos();
  const supuestos = leerSupuestosCotizador();
  if (!supuestos) {
    return <p className="text-cuerpo text-texto-suave">Falta configurar los supuestos iniciales del cotizador.</p>;
  }

  return (
    <Cotizador
      calcular={calcularCotizacion}
      huella={await huellaBorrador(supabase)}
      supuestos={supuestos}
      costoHoraInicial={costoHoraInicial(supuestos)}
      entregables={ENTREGABLES}
      niveles={NIVELES.map(({ id, nombre, pagos }) => ({
        id,
        nombre,
        porcentajes: pagos?.map((pago) => Number(pago) / 100),
      }))}
      maxParcialidades={MAX_PARCIALIDADES}
    />
  );
}
