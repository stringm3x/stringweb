import Link from "next/link";
import { Escenario } from "./Escenario";
import { CUERPO, ENLACE, ETIQUETA, SALA, TITULAR } from "./estilos";

// Sala 3 · El origen de Boaz · Cine (docs/textos.md). La tira ilustra el
// contexto del producto. Entra desde la derecha y los fotogramas se encienden
// al bajar; luego aparecen los créditos (app/salas.css, .cine). Con menos
// movimiento, los tres quedan encendidos.

// Los tres cuadros completos, con su borde, para apagarlos (x = 32, 400, 764).
const CUADROS = ["3.0%", "35.3%", "67.2%"];

// Cuándo cruza cada centinela la línea (65 % de la pantalla), medido desde
// arriba de la tira: entra, cuadro 1, 2, 3 y créditos.
const CENTINELAS = ["-20svh", "0svh", "12svh", "24svh", "32svh"];

export function Sala3Caso() {
  return (
    <section data-theme="noche" className={`${SALA} overflow-x-clip`}>
      <div className="mx-auto flex max-w-contenido flex-col gap-space-5">
        <div className="flex max-w-[760px] flex-col gap-space-4">
          <p className={ETIQUETA}>EL ORIGEN</p>
          <h2 className={TITULAR}>La experiencia detrás de Boaz.</h2>
          <p className={CUERPO}>
            Soy Carlos Avilés, desarrollador y fundador de STRING. Trabajé en la recepción de un
            gimnasio y ahí conocí de cerca su operación. Esa experiencia guio el diseño de Boaz, nuestro
            sistema para gimnasios. Cada sistema que hacemos lo reviso yo antes de entregarlo.{" "}
            <Link href="/nosotros" className={`font-semibold ${ENLACE}`}>
              Conoce la historia
            </Link>
          </p>
        </div>

        <Escenario modo="etapas" activo centrar linea={65} className="cine relative flex flex-col gap-space-5">
          {/* En celular la tira conserva su tamaño y se recorre de lado; cada
              cuadro que se enciende se centra. */}
          <div className="cine-entra">
            <div
              role="region"
              aria-label="Fotogramas sobre el origen de Boaz"
              tabIndex={0}
              data-tira
              className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
            >
              <div className="relative min-w-[720px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/arte/sala3-cine.svg"
                  width={1136}
                  height={300}
                  loading="lazy"
                  decoding="async"
                  alt="Tres fotogramas dibujados: la entrada de un gimnasio, una recepción y una pantalla ilustrativa de Boaz en una laptop."
                  className="block h-auto w-full"
                />
                {CUADROS.map((left, i) => (
                  <div
                    key={left}
                    aria-hidden="true"
                    data-cuadro={i + 2}
                    className="cine-oscuro absolute top-[15.6%] h-[68%] w-[29.6%] bg-fondo/80"
                    style={{ left }}
                  />
                ))}
              </div>
            </div>
          </div>
          {CENTINELAS.map((top) => (
            <span key={top} data-centinela aria-hidden="true" className="absolute inset-x-0 h-px" style={{ top }} />
          ))}
          <p className="cine-creditos font-mono text-etiqueta uppercase text-texto-suave">
            BOAZ · PRODUCTO PROPIO DE STRING
          </p>
        </Escenario>
      </div>
    </section>
  );
}
