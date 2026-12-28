import Link from "next/link";
import { ALCANCE_CONTINUIDAD, GARANTIA_ENTREGA } from "@/app/lib/condiciones-comerciales";
import { Cierre } from "@/app/components/salas/Cierre";
import { CUERPO, ENLACE, ETIQUETA } from "@/app/components/salas/estilos";
import { Boton } from "@/app/components/ui/Boton";
import { DibujoTarjeta, Tarjeta, dosCifras } from "@/app/components/ui/Tarjeta";
import { NIVELES } from "@/app/lib/niveles";
import { CONTINUIDAD_DESDE, DESDE, IVA, SE_COTIZA } from "@/app/lib/precios";
import { IvaIncluido } from "@/app/components/ui/IvaIncluido";
import { metadatosPagina } from "@/app/lib/compartir";

// /sistemas (docs/pagina-nivel.md, textos de docs/textos.md § Sistemas): la
// puerta a los cinco niveles. Solo componentes ya aprobados: las cinco
// Tarjetas, con el dibujo chico de cada nivel (lote 12), el botón de
// diagnóstico y el Cierre de la portada.
const ENTRADA =
  "Empieza por lo que te pasa hoy. Cada nivel incluye todo lo del anterior y suma alcance; ninguno es la versión barata de otro.";

// Título y descripción de Google (lote 18, docs/textos.md § SEO · lote 18).
export const metadata = metadatosPagina({
  titulo: "Sistemas a la medida para tu negocio · STRING",
  descripcion: `Cinco niveles de sistema a la medida, desde ${DESDE.responde} con ${IVA}. Empieza por lo que te pasa hoy; cada nivel suma alcance.`,
  ruta: "/sistemas",
  imagenPropia: true,
});

const INCLUYEN = [
  "El mismo sistema de diseño y el mismo cuidado en cada pantalla.",
  "Su propia obra, que nace contigo.",
  "Resumen por escrito de cada llamada el mismo día y avance por escrito cada viernes.",
  GARANTIA_ENTREGA,
];

export default function SistemasPage() {
  return (
    <>
      <div data-theme="noche" className="bg-fondo px-4 pb-space-8 pt-32 text-texto sm:px-6 lg:px-24 lg:pt-40">
        <div className="mx-auto flex max-w-contenido flex-col gap-space-7">
          <header className="flex max-w-[760px] flex-col gap-space-4">
            <p className={ETIQUETA}>SISTEMAS</p>
            <h1 className="text-balance text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] md:text-[60px] lg:text-[76px]">
              Cinco niveles. La misma calidad.
            </h1>
            <p className="text-cuerpo-l text-texto-suave">{ENTRADA}</p>
          </header>

          {/* Empresa cierra la cuadrícula: dos columnas junto a Controla en
              escritorio, todo el ancho en tableta. */}
          <ul className="grid gap-space-5 md:grid-cols-2 lg:grid-cols-3">
            {NIVELES.map((nivel) => (
              <li key={nivel.slug} className={`flex ${nivel.siguiente ? "" : "md:col-span-2"}`}>
                <Tarjeta
                  href={`/sistemas/${nivel.slug}`}
                  dibujo={<DibujoTarjeta src={nivel.dibujoChico} />}
                  numero={dosCifras(nivel.numero)}
                  className="w-full"
                >
                  <h2 className="text-subtitulo">{nivel.nombre}</h2>
                  <p className="text-cuerpo text-texto">
                    {nivel.cita ? `“${nivel.dices}”` : nivel.dices}
                  </p>
                  <p className={CUERPO}>{nivel.hace}</p>
                  <p className="mt-auto font-mono text-cifra text-texto">
                    {nivel.precio}
                    {nivel.precio !== SE_COTIZA && <> <IvaIncluido /></>}
                  </p>
                  <p className="flex items-center gap-space-2 text-cuerpo font-semibold text-texto">
                    Ver el nivel <span aria-hidden="true">→</span>
                  </p>
                </Tarjeta>
              </li>
            ))}
          </ul>

          <section aria-labelledby="cual" className="flex max-w-[760px] flex-col items-start gap-space-4 border-t border-hairline pt-space-6">
            <h2 id="cual" className="text-subtitulo">
              ¿Cuál es el mío?
            </h2>
            <p className={CUERPO}>
              Si no sabes por dónde empezar, cuéntanos qué te pasa y te decimos qué nivel te toca.
            </p>
            <Boton href="/diagnostico" variante="primario">
              Solicitar diagnóstico
            </Boton>
          </section>

          <section aria-labelledby="incluyen" className="flex max-w-[760px] flex-col gap-space-4 border-t border-hairline pt-space-6">
            <h2 id="incluyen" className="text-subtitulo">
              Todos los niveles incluyen:
            </h2>
            <ul className="flex flex-col gap-space-3">
              {INCLUYEN.map((punto) => (
                <li key={punto} className={`flex gap-space-3 ${CUERPO}`}>
                  <span aria-hidden="true" className="text-acento">
                    ✓
                  </span>
                  {punto}
                </li>
              ))}
            </ul>
            <Link href="/#como-trabajamos" className={`self-start text-cuerpo ${ENLACE}`}>
              Nuestro estándar de servicio
            </Link>
            <p className={CUERPO}>
              La continuidad es opcional. Desde{" "}
              <span className="font-mono text-texto">{CONTINUIDAD_DESDE} MXN</span> al mes <IvaIncluido />.
              {" "}{ALCANCE_CONTINUIDAD}
            </p>
          </section>
        </div>
      </div>
      <Cierre />
    </>
  );
}
