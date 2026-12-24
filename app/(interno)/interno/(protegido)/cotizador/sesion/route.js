import { huellaBorrador } from "@/app/lib/interno/cotizador/huella-borrador";
import { exigirCarlos } from "@/app/lib/interno/exigirCarlos";

export async function GET() {
  const { supabase } = await exigirCarlos();
  return Response.json({ huella: await huellaBorrador(supabase) }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
