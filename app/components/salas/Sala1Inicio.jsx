import { FiArrowDown } from "react-icons/fi";
import { Boton } from "../ui/Boton";
import { Imprenta } from "./Imprenta";

export function Sala1Inicio() {
  return (
    <section data-theme="noche" className="overflow-hidden bg-fondo text-texto">
      <div className="mx-auto max-w-[1268px] px-space-4 pb-space-5 pt-space-7 lg:pb-space-6 lg:pt-space-8">
        <h1 className="mt-space-5 text-[clamp(30px,10.4vw,39px)] font-semibold leading-[1.13] tracking-[-0.035em] sm:text-balance sm:text-[58px] lg:mt-0 lg:text-[clamp(64px,6.32vw,91px)] lg:leading-[1.06]">
          <span className="lg:block">
            Software a la<br className="sm:hidden" />{" "}
            <span className="max-sm:ml-space-2 max-sm:text-texto/90">medida</span>
          </span>{" "}
          <span className="text-texto/90 lg:ml-[11.7%] lg:block lg:text-[0.9em]">
            de cómo<br className="sm:hidden" />{" "}
            <span className="max-sm:ml-space-2">trabaja tu equipo</span>
          </span>
        </h1>
        <p className="mt-5 max-w-[617px] text-cuerpo leading-[1.35] text-texto-suave lg:mt-space-5 lg:text-entrada lg:leading-[1.32]">
          Creamos sistemas a partir de las tareas, las personas y las herramientas de tu negocio.
        </p>

        <Imprenta />

        <div className="mt-9 flex flex-col gap-space-5 lg:mt-space-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col items-center gap-space-1 lg:order-last lg:flex-row lg:gap-3">
            <Boton href="#ejemplo" variante="primario" className="min-h-[50px] w-full lg:w-auto">
              Ver un ejemplo <FiArrowDown aria-hidden="true" className="ml-1 inline-block align-[-0.12em]" />
            </Boton>
            <Boton href="/diagnostico" variante="texto" flecha={false} className="lg:hidden">
              Solicitar diagnóstico
            </Boton>
            <Boton href="/diagnostico" variante="secundario" className="hidden min-h-[50px] lg:inline-flex">
              Solicitar diagnóstico
            </Boton>
          </div>
          <p className="text-[15px] italic leading-[1.4] text-texto-suave lg:text-cuerpo">
            Software hecho con oficio. Y con arte.
            <span aria-hidden="true" className="inicio-firma-cursor ml-1.5 inline-block h-[1em] w-[0.35em] bg-acento align-[-0.15em]" />
          </p>
        </div>
      </div>
    </section>
  );
}
