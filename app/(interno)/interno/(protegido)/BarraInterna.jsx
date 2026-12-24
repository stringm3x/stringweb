"use client";

import { usePathname } from "next/navigation";
import { SalirConfirmado } from "./SalirConfirmado";

const HERRAMIENTAS = [
  ["/interno/diagnostico", "Diagnóstico"],
  ["/interno/cotizador", "Cotizador"],
];
export function BarraInterna({ salir, textosConfirmar }) {
  const ruta = usePathname();

  return (
    <header className="border-b border-borde">
      <div className="mx-auto flex min-h-[64px] w-full max-w-[640px] items-center justify-between gap-space-3 px-4">
        <p className="font-mono text-etiqueta uppercase text-texto">STRING · Interno</p>
        <SalirConfirmado accion={salir} textosConfirmar={textosConfirmar} />
      </div>
      <nav aria-label="Herramientas internas" className="mx-auto flex w-full max-w-[640px] gap-space-4 px-4">
        {HERRAMIENTAS.map(([href, nombre]) => (
          <a
            key={href}
            href={href}
            aria-current={ruta === href ? "page" : undefined}
            className="flex min-h-[44px] items-center text-pequeno text-texto-suave hover:text-texto aria-[current=page]:text-texto aria-[current=page]:underline aria-[current=page]:underline-offset-4"
          >
            {nombre}
          </a>
        ))}
      </nav>
    </header>
  );
}
