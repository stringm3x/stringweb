import { RecorridoVisita } from "@/app/components/inmobiliarias/RecorridoVisita";
import { JsonLd } from "@/app/components/JsonLd";
import { CUERPO, ETIQUETA, TITULAR } from "@/app/components/salas/estilos";
import { CabeceraGiro } from "@/app/components/tu-negocio/CabeceraGiro";
import { CuerdaFija } from "@/app/components/tu-negocio/CuerdaFija";
import { Escalera } from "@/app/components/tu-negocio/Escalera";
import { Boton } from "@/app/components/ui/Boton";
import { Entra } from "@/app/components/ui/Entra";
import { metadatosPagina } from "@/app/lib/compartir";
import { whatsappUrl } from "@/app/lib/contacto";
import { giroPorSlug } from "@/app/lib/giros";
import { migas } from "@/app/lib/jsonld";

const GIRO = giroPorSlug("inmobiliarias");

// TODO(textos): copy del prototipo para revisión editorial de Carlos.
export const metadata = metadatosPagina({
  titulo: GIRO.tituloSeo,
  descripcion: GIRO.descripcionSeo,
  ruta: GIRO.href,
  imagenPropia: true,
});

const FILAS = [
  {
    nivel: "responde",
    pasa: "Te piden informes sobre un desarrollo mientras tus asesores están en visitas.",
    hace: "Una página para presentar el desarrollo, un formulario de interés y una primera respuesta.",
  },
  {
    nivel: "organiza",
    pasa: "Cada asesor tiene sus propios chats y cuesta saber quién atiende a cada prospecto.",
    hace: "Un registro de solicitudes con el inmueble de interés, el asesor asignado y la etapa de atención.",
  },
  {
    nivel: "automatiza",
    pasa: "El equipo agenda visitas y tiene que recordar a quién le falta seguimiento.",
    hace: "Una agenda de visitas con recordatorios y seguimiento de las solicitudes pendientes.",
  },
  {
    nivel: "controla",
    pasa: "Necesitas revisar varios desarrollos y saber qué está haciendo cada asesor.",
    hace: "Un panel a la medida para consultar solicitudes, visitas y pendientes por desarrollo, inmueble y asesor.",
  },
  {
    nivel: "empresa",
    pasa: "Varias oficinas o equipos comparten desarrollos y necesitan permisos distintos.",
    hace: "Un sistema para coordinar equipos y accesos. El alcance se define en el mapa de procesos y se cotiza por proyecto.",
  },
];

export default function InmobiliariasPage() {
  return (
    <div data-theme="noche" className="bg-fondo px-4 pb-space-8 pt-32 text-texto sm:px-6 lg:px-24 lg:pt-40">
      <JsonLd datos={migas([["Inicio", "/"], ["Tu negocio", "/tu-negocio"], [GIRO.nombre, GIRO.href]])} />
      <div className="mx-auto flex max-w-contenido flex-col gap-space-7">
        <CabeceraGiro giro={GIRO} volver="Tu negocio · Empresas" volverHref="/tu-negocio/empresas">
          <p className={CUERPO}>
            Cuando tienes varios desarrollos, tu equipo puede ver qué inmueble le interesa a cada prospecto,
            quién lo atiende y qué falta por hacer.
          </p>
          <Boton href="#recorrido" variante="texto" className="self-start">Ver el recorrido de una visita</Boton>
        </CabeceraGiro>

        <section id="recorrido" tabIndex={-1} aria-labelledby="recorrido-titulo" className="flex scroll-mt-24 flex-col gap-space-4 border-t border-hairline pt-space-6">
          <h2 id="recorrido-titulo" className="text-balance text-subtitulo md:text-[40px]">
            De la solicitud al seguimiento.
          </h2>
          <p className={`max-w-[43rem] ${CUERPO}`}>
            Registra una solicitud por un inmueble, asígnala a un asesor y programa una visita de ejemplo.
            La ficha reúne lo que el equipo necesita para dar seguimiento.
          </p>
          <RecorridoVisita />
          <Boton href="/diagnostico" variante="texto" className="self-start">Solicitar diagnóstico gratuito</Boton>
        </section>

        <Entra as="section" aria-labelledby="haria" className="flex flex-col gap-space-4 border-t border-hairline pt-space-6">
          <h2 id="haria" className={ETIQUETA}>Lo que haría tu sistema</h2>
          <ol className="flex flex-col">
            {GIRO.puntos.map((punto, i) => (
              <li key={punto} className="flex flex-col gap-space-3 pt-space-4">
                <CuerdaFija calibre={i === 3 ? 2.4 : 1.2} verde={i === 3} orden={i} />
                <p className="grid grid-cols-[40px_1fr] gap-space-3 text-cuerpo-l text-texto">
                  <span className="font-mono text-cifra text-texto-suave">0{i + 1}</span>
                  {punto}
                </p>
              </li>
            ))}
          </ol>
          <p className={CUERPO}>Son ejemplos. Tu sistema se define en el mapa de procesos.</p>
        </Entra>

        <section aria-labelledby="operacion-titulo" className="flex flex-col gap-space-5 border-t border-hairline pt-space-6">
          <h2 id="operacion-titulo" className="text-balance text-subtitulo md:text-[40px]">
            Empieza por lo que tu equipo necesita hoy.
          </h2>
          <p className={`max-w-[43rem] ${CUERPO}`}>
            El recorrido combina registro, asignación, agenda y seguimiento. Puedes empezar por recibir solicitudes
            y sumar funciones conforme lo necesite tu operación.
          </p>
          <Escalera filas={FILAS} />
        </section>

        <section aria-labelledby="diagnostico-inmobiliarias-titulo" className="flex flex-col items-start gap-space-4 border-t border-hairline pt-space-6">
          <h2 id="diagnostico-inmobiliarias-titulo" className={`max-w-[19em] ${TITULAR}`}>
            Revisemos cómo trabaja tu inmobiliaria.
          </h2>
          <p className={`max-w-[40rem] ${CUERPO}`}>
            En una llamada gratuita de 20 a 30 minutos, vemos cómo recibes solicitudes, cómo las reparten tus asesores
            y cómo les dan seguimiento. El alcance y el precio quedan por escrito en la propuesta.
          </p>
          <div className="flex flex-wrap items-center gap-x-space-4 gap-y-space-2">
            <Boton href="/diagnostico" variante="primario">Solicitar diagnóstico</Boton>
            <Boton href={whatsappUrl()} variante="texto" flecha={false}>Escríbenos por WhatsApp</Boton>
          </div>
          <p className="text-pequeno text-texto-suave">Te respondemos en un día hábil.</p>
        </section>
      </div>
    </div>
  );
}
