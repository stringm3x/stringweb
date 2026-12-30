import { RecorridoInscripcion } from "@/app/components/escuelas/RecorridoInscripcion";
import { JsonLd } from "@/app/components/JsonLd";
import { CUERPO, TITULAR } from "@/app/components/salas/estilos";
import { CabeceraGiro } from "@/app/components/tu-negocio/CabeceraGiro";
import { Escalera } from "@/app/components/tu-negocio/Escalera";
import { Boton } from "@/app/components/ui/Boton";
import { Hilo } from "@/app/components/ui/Hilo";
import { metadatosPagina } from "@/app/lib/compartir";
import { whatsappUrl } from "@/app/lib/contacto";
import { giroPorSlug } from "@/app/lib/giros";
import { migas } from "@/app/lib/jsonld";

const GIRO = giroPorSlug("escuelas");

// TODO(textos): copy del prototipo para revisión editorial de Carlos.
export const metadata = metadatosPagina({
  titulo: GIRO.tituloSeo,
  descripcion: "Sistemas a la medida para academias y escuelas que necesitan registrar solicitudes, organizar grupos y consultar inscripciones y colegiaturas.",
  ruta: GIRO.href,
  imagenPropia: true,
});

const FILAS = [
  {
    nivel: "responde",
    pasa: "Durante las clases se acumulan las preguntas de horarios y costos.",
    hace: "Una página con tus cursos, formulario y una primera respuesta cuando alguien pide informes.",
  },
  {
    nivel: "organiza",
    pasa: "Cada persona del equipo tiene una lista distinta de quienes preguntaron.",
    hace: "Un registro de solicitudes con el curso de interés, el responsable y la etapa de cada seguimiento.",
  },
  {
    nivel: "automatiza",
    pasa: "Recepción agenda clases de prueba y después tiene que recordar a quién darle seguimiento.",
    hace: "Agenda de clases de prueba, recordatorios y seguimiento de las solicitudes.",
  },
  {
    nivel: "controla",
    pasa: "Necesitas revisar grupos, inscripciones y colegiaturas sin cruzar varias hojas.",
    hace: "Un panel a la medida con alumnos por grupo e historial de pagos registrados.",
  },
  {
    nivel: "empresa",
    pasa: "Varias sedes necesitan compartir información y cada equipo tiene tareas y permisos distintos.",
    hace: "Un sistema para consultar grupos por sede y definir lo que puede gestionar cada equipo. Se cotiza después del mapa de procesos.",
  },
];

export default function EscuelasPage() {
  return (
    <div data-theme="noche" className="bg-fondo px-4 pb-space-8 pt-32 text-texto sm:px-6 lg:px-24 lg:pt-40">
      <JsonLd datos={migas([["Inicio", "/"], ["Tu negocio", "/tu-negocio"], [GIRO.nombre, GIRO.href]])} />
      <div className="mx-auto flex max-w-contenido flex-col gap-space-7">
        <CabeceraGiro giro={GIRO} volver="Tu negocio · Empresas" volverHref="/tu-negocio/empresas">
          <p className={CUERPO}>
            Recepción puede ver quién pidió informes, qué curso le interesa y si ya pasó a coordinación o quedó inscrito.
          </p>
          <Boton href="#recorrido" variante="texto" className="self-start">
            Ver el recorrido de una solicitud
          </Boton>
        </CabeceraGiro>

        <section id="recorrido" tabIndex={-1} aria-labelledby="recorrido-titulo" className="flex scroll-mt-24 flex-col gap-space-4 border-t border-hairline pt-space-6">
          <h2 id="recorrido-titulo" className="text-balance text-subtitulo md:text-[40px]">
            De pedir informes a inscribirse.
          </h2>
          <p className={`max-w-[43rem] ${CUERPO}`}>
            Registra una solicitud de ejemplo, asígnala a coordinación y revisa cómo se confirma la inscripción.
          </p>
          <RecorridoInscripcion />
          <Boton href="/diagnostico" variante="texto" className="self-start">Solicitar diagnóstico gratuito</Boton>
        </section>

        <section aria-labelledby="operacion-titulo" className="flex flex-col gap-space-5 border-t border-hairline pt-space-6">
          <h2 id="operacion-titulo" className="text-balance text-subtitulo md:text-[40px]">
            Desde recibir informes hasta coordinar sedes.
          </h2>
          <p className={`max-w-[43rem] ${CUERPO}`}>La demo llega hasta la inscripción. Responde cubre la página de cursos y la primera respuesta.</p>
          <Escalera filas={FILAS} />
        </section>

        <section id="diagnostico-escuelas" aria-labelledby="diagnostico-escuelas-titulo" className="relative flex scroll-mt-24 flex-col items-start gap-space-4 pt-space-6">
          <Hilo sala />
          <h2 id="diagnostico-escuelas-titulo" className={`max-w-[19em] ${TITULAR}`}>
            Revisemos cómo trabaja tu academia.
          </h2>
          <p className={`max-w-[40rem] ${CUERPO}`}>
            En una llamada gratuita de 20 a 30 minutos, vemos cómo te piden informes, quién les da
            seguimiento y cómo registras inscripciones y pagos. El alcance y el precio quedan por escrito en la propuesta.
          </p>
          <div className="flex flex-wrap items-center gap-x-space-4 gap-y-space-2">
            <Boton href="/diagnostico" variante="primario">Solicitar diagnóstico gratuito</Boton>
            <Boton href={whatsappUrl()} variante="texto" flecha={false}>Escríbenos por WhatsApp</Boton>
          </div>
        </section>
      </div>
    </div>
  );
}
