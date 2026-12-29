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
  descripcion: "Organiza cotizaciones, clientes, pedidos, inventario y cobranza en un sistema a la medida para distribuidoras y mayoristas.",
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
    hace: "Un sistema para coordinar sedes y permisos. El alcance se define en el mapa de procesos y se cotiza por proyecto.",
  },
];

export default function DistribuidorasPage() {
  return (
    <div data-theme="noche" className="bg-fondo px-4 pb-space-8 pt-32 text-texto sm:px-6 lg:px-24 lg:pt-40">
      <JsonLd datos={migas([["Inicio", "/"], ["Tu negocio", "/tu-negocio"], [GIRO.nombre, GIRO.href]])} />
      <div className="mx-auto flex max-w-contenido flex-col gap-space-7">
        <CabeceraGiro giro={GIRO} volver="Tu negocio · Empresas" volverHref="/tu-negocio/empresas">
          <p className={CUERPO}>
            Ventas puede ver qué cotizaciones esperan revisión y a quién le toca dar seguimiento.
            Cuando el alcance lo pide, el mismo sistema reúne pedidos, inventario y cobranza.
          </p>
          <Boton href="#recorrido" variante="texto" className="self-start">
            Ver el recorrido de una cotización
          </Boton>
        </CabeceraGiro>

        <section id="recorrido" tabIndex={-1} aria-labelledby="recorrido-titulo" className="flex scroll-mt-24 flex-col gap-space-4 border-t border-hairline pt-space-6">
          <h2 id="recorrido-titulo" className="text-balance text-subtitulo md:text-[40px]">
            De la solicitud al seguimiento.
          </h2>
          <p className={`max-w-[43rem] ${CUERPO}`}>
            Prepara un pedido, revisa sus partidas y decide cuándo la cotización está lista para que ventas le dé seguimiento.
          </p>
          <RecorridoCotizacion />
          {/* Un corte de video autorizado podría ir aquí, con imagen previa y carga bajo demanda. */}
          <div className="flex flex-wrap items-center gap-x-space-4 gap-y-space-1">
            <p className="max-w-[43rem] text-pequeno text-texto-suave">
              En la simulación no se envían mensajes ni se reserva inventario.
            </p>
            <Boton href="/diagnostico" variante="texto">Solicitar diagnóstico gratuito</Boton>
          </div>
        </section>

        <section aria-labelledby="operacion-titulo" className="flex flex-col gap-space-5 border-t border-hairline pt-space-6">
          <h2 id="operacion-titulo" className="text-balance text-subtitulo md:text-[40px]">
            Empieza por lo que hoy se te pierde.
          </h2>
          <div className="grid gap-space-4 md:grid-cols-2 md:gap-space-6">
            <div className="flex flex-col gap-space-2 border-t border-hairline pt-space-3">
              <h3 className="text-cuerpo font-semibold">Cotizaciones y clientes</h3>
              <p className={CUERPO}>
                Puedes empezar con un registro de clientes, lo que pidió cada uno y quién sigue la cotización.
                Ventas puede retomar una conversación sin revisar todos los chats.
              </p>
            </div>
            <div className="flex flex-col gap-space-2 border-t border-hairline pt-space-3">
              <h3 className="text-cuerpo font-semibold">Pedidos, inventario y cobranza</h3>
              <p className={CUERPO}>
                Agrega en otra etapa el control de lo que se surte, las existencias por almacén y los saldos pendientes.
                Si ya usas otras herramientas, revisamos qué conviene conectar antes de cotizar.
              </p>
            </div>
          </div>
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
            <Boton href="/diagnostico" variante="primario">Solicitar diagnóstico</Boton>
            <Boton href={whatsappUrl()} variante="texto" flecha={false}>Escríbenos por WhatsApp</Boton>
          </div>
          <p className="text-pequeno text-texto-suave">Te respondemos en un día hábil.</p>
        </section>
      </div>
    </div>
  );
}
