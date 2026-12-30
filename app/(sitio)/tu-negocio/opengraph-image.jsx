import { TAMANO, imagenCompartir } from "@/app/lib/imagenCompartir";

// Imagen para compartir de /tu-negocio: el logo y su titular.
const TITULAR = "Elige tu giro. Compara los niveles.";

export const alt = `Tu negocio · STRING — ${TITULAR}`;
export const size = TAMANO;
export const contentType = "image/png";

export default function Image() {
  return imagenCompartir(TITULAR);
}
