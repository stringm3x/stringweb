import { RecorridoCotizacion } from "@/app/components/distribuidoras/RecorridoCotizacion";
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

const GIRO = giroPorSlug("distribuidoras");

// TODO(textos): copy del prototipo para revisión editorial de Carlos.
export const metadata = metadatosPagina({
  titulo: GIRO.tituloSeo,
  descripcion: "Sistemas a la medida para distribuidoras y mayoristas que necesitan revisar cotizaciones y consultar pedidos, existencias y saldos por cobrar.",
  ruta: GIRO.href,
  imagenPropia: true,
});

const FILAS = [
  {
    nivel: "responde",
    pasa: "Te preguntan por tus productos mientras el equipo está tomando pedidos.",
    hace: "Una página con tus líneas de producto, un formulario y una primera respuesta para quien pide informes.",
  },
  {
    nivel: "organiza",
    pasa: "Las cotizaciones quedan en chats y nadie tiene claro a quién le toca retomarlas.",
    hace: "Un registro de clientes y cotizaciones con la etapa y el responsable del seguimiento.",
  },
  {
    nivel: "automatiza",
    pasa: "Las cotizaciones esperan revisión y ventas tiene que recordar cuáles siguen abiertas.",
    hace: "Avisos de revisión y recordatorios para dar seguimiento a las cotizaciones pendientes.",
  },
  {
    nivel: "controla",
    pasa: "Para saber qué surtir y cuánto cobrar tienes que cruzar varias hojas.",
    hace: "Un panel a la medida para revisar pedidos, existencias y saldos por cobrar.",
  },
  {
    nivel: "empresa",
    pasa: "Varias sucursales o almacenes necesitan coordinar pedidos con accesos distintos.",
    hace: "Un sistema para consultar pedidos y existencias por almacén, con permisos por equipo. Se cotiza después del mapa de procesos.",
  },
];

export default function DistribuidorasPage() {
  return (
    <div data-theme="noche" className="bg-fondo px-4 pb-space-8 pt-32 text-texto sm:px-6 lg:px-24 lg:pt-40">
      <JsonLd datos={migas([["Inicio", "/"], ["Tu negocio", "/tu-negocio"], [GIRO.nombre, GIRO.href]])} />
      <div className="mx-auto flex max-w-contenido flex-col gap-space-7">
        <CabeceraGiro giro={GIRO} volver="Tu negocio · Empresas" volverHref="/tu-negocio/empresas">
          <p className={CUERPO}>
            Ventas puede ver qué cotizaciones esperan revisión, qué pidió el cliente y quién se hará cargo del seguimiento.
          </p>
          <Boton href="#recorrido" variante="texto" className="self-start">
            Ver el recorrido de una cotización
          </Boton>
        </CabeceraGiro>

        <section id="recorrido" tabIndex={-1} aria-labelledby="recorrido-titulo" className="flex scroll-mt-24 flex-col gap-space-4 border-t border-hairline pt-space-6">
          <h2 id="recorrido-titulo" className="text-balance text-subtitulo md:text-[40px]">
            De la solicitud a la revisión de partidas.
          </h2>
          <p className={`max-w-[43rem] ${CUERPO}`}>
            Prepara un borrador, compara las cantidades con existencias ficticias y aprueba la cotización de ejemplo.
          </p>
          <RecorridoCotizacion />
          <Boton href="/diagnostico" variante="texto" className="self-start">Solicitar diagnóstico gratuito</Boton>
        </section>

        <section aria-labelledby="operacion-titulo" className="flex flex-col gap-space-5 border-t border-hairline pt-space-6">
          <h2 id="operacion-titulo" className="text-balance text-subtitulo md:text-[40px]">
            Desde recibir consultas hasta coordinar almacenes.
          </h2>
          <p className={`max-w-[43rem] ${CUERPO}`}>La demo muestra la revisión de una cotización. Responde cubre la página de productos y la primera respuesta.</p>
          <Escalera filas={FILAS} />
        </section>

        <section id="diagnostico-distribuidoras" aria-labelledby="diagnostico-distribuidoras-titulo" className="relative flex scroll-mt-24 flex-col items-start gap-space-4 pt-space-6">
          <Hilo sala />
          <h2 id="diagnostico-distribuidoras-titulo" className={`max-w-[19em] ${TITULAR}`}>
            Revisemos cómo trabaja tu distribuidora.
          </h2>
          <p className={`max-w-[40rem] ${CUERPO}`}>
            En una llamada gratuita de 20 a 30 minutos, vemos cómo entra una cotización, quién la revisa
            y cómo le das seguimiento. El alcance y el precio quedan por escrito en la propuesta.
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
