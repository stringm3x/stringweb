import { TAMANO, imagenCompartir } from "@/app/lib/imagenCompartir";
import { giroPorSlug } from "@/app/lib/giros";

export const alt = "El logo de STRING sobre noche y el titular del giro.";
export const size = TAMANO;
export const contentType = "image/png";

export default function Image() {
  return imagenCompartir(giroPorSlug("distribuidoras").recorrido.titular);
}
