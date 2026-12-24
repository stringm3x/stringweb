import "server-only";

import { createHash } from "node:crypto";
import { notFound } from "next/navigation";
import { idDeSesion } from "../intentos";

// Se llama después de exigirCarlos(). La huella solo distingue borradores
// de distintas sesiones. Ninguna ruta la acepta como credencial.
export async function huellaBorrador(supabase) {
  const { data } = await supabase.auth.getSession();
  const id = idDeSesion(data?.session?.access_token);
  if (!id) notFound();
  return createHash("sha256").update("cotizador:").update(id).digest("hex");
}
