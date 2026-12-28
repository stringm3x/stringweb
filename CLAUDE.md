# CLAUDE.md — stringwebs.com

Este repo es SOLO el sitio público de STRING (stringwebs.com): código, estructura, copy y diseño.
Boaz, el sistema para gimnasios (código, base de datos, `app.gym.stringwebs.com`), vive en otro repo
(`string-gym-saas`).
Aquí solo se habla de él como producto en venta.

## Fuentes de verdad (solo lectura)

| Documento | Manda en |
|---|---|
| `docs/kb/KB-Maestro-STRING.md` | Negocio, niveles, precios, cifras autorizadas (Parte 8), el sitio (Parte 7) |
| `docs/condiciones-comerciales.md` | Condiciones públicas de sistemas a la medida vigentes desde el 28 dic 2026 |
| `docs/diseno.md` (STRING — Identidad) | Todo lo visual: logo, color, tipografía, arte, salas |
| `docs/sistema/` (Identidad 2026) | Tokens (`tokens.json`), componentes con HTML de referencia (Logo, Botón, Ciudad, Cuerda, Galería, Portada) |
| `docs/textos.md` (Textos del sitio) | El copy final de cada sala, formulario, pie y legales |
| `docs/calidad.md` (La calidad en STRING) | Reglas de calidad, tokens de movimiento y `--alerta`, y los estados de cada componente (botón, campo, píldora, tarjeta, barra, menú, transiciones) |
| `docs/movimiento-salas.md` (El movimiento de las salas) | El movimiento de cada sala: momentos, tipo, capas y estado con menos movimiento |
| `docs/pagina-nivel.md` (La página de nivel y /sistemas) | La estructura de `/sistemas` y de cada página de nivel, la ficha de la obra y la barra |

Si el código contradice un documento, manda el documento y se reporta. Si dos documentos chocan:
textos → `textos.md`; componentes, estados y movimiento → `calidad.md`; visual → `diseno.md`;
negocio y cifras → KB. Para soporte, garantía, continuidad y pagos de proyectos nuevos rigen
las condiciones públicas vigentes. Si no se resuelve, se pregunta.
Estado del trabajo y deuda técnica: `docs/estado.md`. Reportes por lote: `reportes/`.

## Qué es STRING

Taller de software mexicano, en CDMX, fundado por Carlos Avilés: crea sus propios productos SaaS y
construye sistemas a la medida, con calidad premium y con arte. STRING es la casa; cada producto
tiene su marca y STRING lo firma.

- **Sistemas a la medida:** cinco niveles, una sola familia, misma calidad; cambia el alcance.
  En el sitio solo se muestra el "desde": Responde $9,500 · Organiza $21,000 · Automatiza $32,500 ·
  Controla $46,500 · Empresa se cotiza. Continuidad opcional: Cuida desde $2,100 · Mejora desde $3,500 · Impulsa desde $5,800 MXN al mes.
  Todos con IVA incluido (4 nov); en pantalla, la etiqueta "IVA incluido" junto a cada precio.
- **Productos:** Boaz, producto propio de STRING para digitalizar la operación de gimnasios. Barberías, clínicas y
  restaurantes no existen todavía: nunca se presentan como disponibles.
- **Boaz Escala y Pro fundador (lote 21, decisión de Carlos, 6 nov).** Excepción a "nada que no exista aparece en
  pantalla": Escala ($1,999 al mes · $19,990 al año) aparece SOLO en `/boaz`, como "Próximamente", y no se puede
  contratar (nunca "Contratar" ni enlace a `/gym/registro` desde Escala; su botón abre WhatsApp). El Pro fundador
  ($799 al mes, fijo 12 meses, 5 lugares) es público SOLO en su sección de `/boaz`. Ninguno de los dos aparece en
  `/gym/registro`, `/productos`, el JSON-LD (offers solo Starter y Pro) ni en ningún otro lugar. Cifras en
  `app/lib/precios.js` (`BOAZ_ESCALA`, `BOAZ_FUNDADOR`, aparte de `BOAZ`); lugares restantes y estado de Escala
  ("desarrollo" o "pruebas") a mano en `app/lib/boaz-lanzamiento.js`. La palabra "bot" no aparece en textos públicos.

Si un precio en el código no coincide con estos, se reporta. No se corrige por cuenta propia.

Mensajes vigentes:
- Titular de la portada: "Software hecho con oficio. Y con arte."
- Sala de continuidad: "El sistema trabaja aunque tu negocio no esté disponible."
- Entrada de los niveles: "Arte y calidad no están peleados."
- **Retirado:** "No necesitas más seguidores. Necesitas un sistema que convierta."

## A quién le habla el sitio

Al dueño de un negocio con local en México (y a empresas por el nivel Empresa), no técnico, que
entra desde el celular. Casi siempre ya conoció a Carlos. La portada no es catálogo: es prueba de
credibilidad. Qué hacemos, para quién, cuánto cuesta y qué sigue: en 5 segundos, en un celular.

## Reglas y metas para todo el sitio

**Metas en celular:** Lighthouse rendimiento ≥ 90, accesibilidad ≥ 95, buenas prácticas y SEO ≥ 95,
LCP < 2.5 s, CLS < 0.1, contraste ≥ 4.5:1. Si una no se cumple, se dice en el reporte.

- Stack actual, sin migrar. Celular primero.
- El arte nunca tapa texto, botones ni precios; sin arte, la página sigue vendiendo.
- Con menos movimiento (`prefers-reduced-motion`) todo queda quieto; el sonido empieza apagado.
- Solo se anima `transform`, `opacity` y `clip-path`; los cambios de color son instantáneos.
  Ninguna duración ni curva suelta: todas salen de los tokens (`docs/calidad.md` § 2).
- Cada componente tiene sus 8 estados (`docs/calidad.md` § 3) y pasa la lista "Antes de publicar".
- Todo usable con teclado y foco visible.
- Un solo acento en la interfaz: el verde. El color cálido vive solo en el arte.
- Anton solo en el logo, y el logo va como SVG en línea.
- Precios y cifras en Geist Mono, tal como en `docs/textos.md`. Nada inventado. Excepción: Dentro de la identidad de Boaz, las cifras y etiquetas van en Ubuntu Mono
  (`/boaz` y `/gym`, lote 9b).
- Boaz sale con su nombre desde el lote 9, con la firma "by STRING" (decisión de Carlos, 29 oct; el
  registro en el IMPI se hace cuando haya ingresos). Su logo y su lámina vienen de `string-gym-saas`.
- Nunca se publica en producción sin el visto bueno de Carlos.
- No se toca `app.gym.stringwebs.com` ni su base de datos.

## Reglas de trabajo

1. NO inventar datos: ni testimonios, ni logos, ni clientes, ni métricas, ni casos. Si falta un
   dato o un texto, se deja `// TODO(dato):` o `// TODO(textos):` y se avisa.
2. NO cambiar el sistema de diseño sin petición explícita.
3. Un lote = una rama; cada bloque = un commit. Nada de refactors de paso.
4. Trabajo en ramas. Nada se fusiona a `main` sin el visto bueno de Carlos.
5. Toda ruta que cambie lleva redirect 301.
6. Mostrar el diff antes de aplicar.
7. Verificar en móvil (≈375 px).
8. `npm run build` limpio y `npm test` en verde antes de cerrar un lote.

## Identidad visual (resumen; manda `docs/diseno.md`)

- **Color.** Noche `#000000` · Línea `#F5F5F3` (texto sobre noche) · Luz `#50FF05` (el acento) ·
  Neblina `#9A9A9F` (secundario sobre noche) · Pared `#F4F2EC` · Tinta `#111214` (texto sobre
  pared) · Verde profundo `#1A7F00` (acento sobre pared, nunca en texto < 14 px) · Grafito `#5F6368`.
  `#50FF05` solo sobre noche. Texto encima del verde: negro. **El fondo claro es de Boaz** (Carlos, 2 nov): pared
  solo en `/boaz`, `/gym`, `#boaz` de `/productos` y la galería (sala 5); todo lo demás en noche (lote 11). El azul `#004aad` y el dorado
  `#f6c75e` del sitio anterior se retiran con el rehecho.
- **Tipografía.** Anton solo en el logo (ya va a trazo en el SVG, no hace falta cargarla). Geist
  para titulares (600, -0.035 em) y texto (17–22 px). Geist Mono para cifras, precios y etiquetas
  en mayúsculas.
- **Botones** en píldora, mínimo 48 px de alto (44 px en la barra); uno principal verde por pantalla
  ("Solicitar diagnóstico"); foco de 2 px en línea (tinta sobre pared) con 3 px de separación.
- **Movimiento.** `--dur-rapido` 150 ms · `--dur-normal` 300 ms · `--dur-lento` 600 ms · `--curva`
  `cubic-bezier(.2, 0, 0, 1)` · `--parpadeo` 1.1 s `steps(1)`. El arte usa `--arte-dur-*`.
- **Alerta** solo para errores: `#FF6B5A` sobre noche, `#B3261E` sobre pared.
- **Arte.** La ciudad de una línea (sin luna desde el 30 oct), las cuerdas (sonido opcional, apagado al cargar), la
  galería y las estrellas. Dibujo de línea; nada de 3D ni video. Única foto: Carlos, sala 3.
  Paleta del arte: la del 29 oct en `docs/diseno.md`. La brochada, el grano y el grabado del sitio
  anterior se retiran.
- **Animación:** cada una se explica en una frase y nada parpadea más rápido que el cursor (1.1 s).

## La portada: siete salas en una sola página

1 Inicio (literatura) · 2 El problema (escultura) · 3 El origen de Boaz (cine) ·
4 Los niveles (música, `#niveles`) · 5 La galería (pintura, `#galeria`) · 6 Cómo trabajamos
(arquitectura, incluye el estándar de servicio) · 7 Continuidad (danza). Después: preguntas
frecuentes, cierre y pie. Sin bloque "quién soy" en la portada: Carlos se presenta en la sala 3.

Al lanzar: literatura, música y pintura completas; escultura, cine, arquitectura y danza en versión
quieta (`public/arte/`). La sala 3 cuenta cómo la experiencia de Carlos en recepción orientó el diseño de Boaz.

Barra (lote 8, `docs/pagina-nivel.md`): logo · Sistemas (`/sistemas`) · Tu negocio (`/tu-negocio`, lote 11) ·
Productos (`/productos`, lote 9a) · Nosotros · "Solicitar diagnóstico" (`/diagnostico`).
Galería ya no va en la barra; sigue como sala 5 (`/#galeria`).

## Rutas

Páginas: `/`, `/sistemas` y `/sistemas/responde`, `/organiza`, `/automatiza`, `/controla`,
`/empresa` (lote 8, `docs/pagina-nivel.md`), `/nosotros`, `/diagnostico`, `/aviso-de-privacidad`,
`/terminos`, `/productos` (lote 9a: Boaz en `#boaz` y a la medida en `#medida`), `/boaz` (lote 9b), `/tu-negocio`,
`/tu-negocio/empresas` y los nueve giros (`/tu-negocio/barberias`, `/clinicas`, `/restaurantes`, `/tiendas`,
`/distribuidoras`, `/inmobiliarias`, `/escuelas`, `/hoteles`, `/cadenas`; lote 11), 404. Se conservan
`/gym/registro` y `/gym/gracias`, con la identidad de Boaz desde el lote 9b (envían a `app.gym.stringwebs.com`; no se
toca ese envío). No se crean `/galeria`,
`/estandar` ni `/preguntas`. `/#niveles` sigue como ancla de la portada.

**Ruta privada: `/interno/*`** (lote 16). Herramienta de Carlos para las llamadas con prospectos:
`/interno/entrar` y `/interno/diagnostico`. Solo entra Carlos (UUID `INTERNO_USUARIO_ID`, contraseña +
TOTP, sesión aal2, validado en el servidor); si falta algo, no se entra. Sin sitemap, menú, pie,
canonical, Open Graph ni redirect; `noindex` en la metadata y `X-Robots-Tag: noindex, nofollow` +
Cache-Control con `no-store` (`private` cuando Next lo permite) desde `proxy.js`. `public/robots.txt` no la menciona. Sin Header
ni Footer del sitio y sin medición (Analytics y Speed Insights la descartan).
Supabase: proyecto propio de STRING, nunca la base de Boaz. Solo se usa en `app/(interno)/` y
`app/lib/interno/`; dos excepciones, `scripts/interno/enrolar-totp.mjs` (alta del TOTP) y
`scripts/interno/cambiar-contrasena.mjs` (cambio de contraseña sin tocar el TOTP): se corren a mano y nada
los importa. Cada página, server action y route handler de `/interno` llama a
`exigirCarlos()`, salvo estas tres acciones de la entrada:
- "Entrar" (contraseña): si el usuario que inicia sesión no es `INTERNO_USUARIO_ID`, cierra la sesión
  de inmediato y responde el error genérico. Si es Carlos, la cuenta de códigos fallidos empieza en 0.
- "Verificar" (código): exige la sesión aal1 de Carlos antes y aal2 de Carlos después; con otro UUID,
  cierra la sesión. Un código con formato malo (no son 6 dígitos) es solo error de validación: no
  llega a Supabase ni cierra la sesión. Un código incorrecto deja la sesión en aal1 y permite
  reintentar; al quinto fallido seguido, cierra la sesión y vuelve a correo y contraseña. La cuenta
  vive en una cookie httpOnly firmada con `INTERNO_SECRETO` y ligada a la sesión; si no se puede
  validar (falta, alterada, de otra sesión o caducada), cuenta como límite alcanzado.
- "Salir": solo cierra la sesión.
El error es siempre el mismo ("No se pudo entrar. Revisa los datos."): no revela si el correo
existe, si la contraseña o el código fallaron o si el usuario no es el permitido.

Redirects (en `next.config.mjs`, con `statusCode: 301`, no `permanent: true`, que emite 308).
Sin cadenas: cada ruta vieja apunta al destino final.

| Vieja | Destino |
|---|---|
| `/servicios`, `/servicios/:id`, `/Services`, `/Services/:id` | `/sistemas` |
| `/proyectos`, `/Proyects` | `/#galeria` |
| `/cotizacion`, `/quote` | `/diagnostico` |
| `/Us` | `/nosotros` |
| `/privacy-policy`, `/privacidad` | `/aviso-de-privacidad` |
| `/terms` | `/terminos` |
| `/saas`, `/gym/empezar` | `/boaz` |

En el mismo cambio de una ruta se actualizan enlaces internos, nav, pie, `app/sitemap.js`, el
canonical y los datos estructurados.

## Contacto

Correo: `stringwebmx@gmail.com` (no `hola@stringwebs.com`). WhatsApp: `525545524847`, el que ya
está en el repo; vive en una sola constante desde el lote 1.

## Cifras públicas

Solo las de la Parte 8 del KB, tal como las usa `docs/textos.md`: 5 niveles y diagnóstico
inicial en 24 horas. Fuente de la cifra del diagnóstico: `app/lib/stats.js`.
Las afirmaciones sobre clientes, uso y resultados requieren evidencia verificable.
Retiradas: "10+ clientes", "2+ años", "3 sectores", "30 % más conversión", "nadie en México".

## Voz y copy

El copy sale de `docs/textos.md`, palabra por palabra. Lo que no esté ahí se marca
`TODO(textos)` y se pregunta. Español de México, frases cortas que afirman, sin promesas de
ventas. "Panel", no "dashboard"; "prospecto", no "lead". Prohibido: muros de logos de tecnologías,
fotos de stock y superlativos sin respaldo.

## Stack y comandos

- Next.js 16.1 (App Router), React 19, Tailwind 3.4, react-hook-form + zod, nodemailer.
- **JavaScript puro. No migrar a TypeScript.**
- `npm run dev` · `npm run build` · `npm test` (Vitest; hoy solo cubre `quote-schema`).
- `npm run lint` está roto (el parser exige `typescript`): deuda técnica, no se arregla de paso.
- Correo: `app/lib/mailer.js` (SMTP). No se agrega Resend ni otro proveedor.
- Protección del formulario: Turnstile, el mismo widget del formulario de gym
  (`app/gym/components/TurnstileWidget.jsx`).
- Despliegue: Vercel desde GitHub (`stringm3x/stringweb`).

## Mapa del repo

- Portada: `app/(sitio)/page.jsx` + `app/components/home/*.jsx` (se rehace por salas).
- Sistemas: `app/(sitio)/sistemas/` + `app/components/sistemas/*.jsx` (una sola página de nivel); los datos
  de los cinco niveles viven en `app/lib/niveles.js` (también los usa la sala 4).
- Productos: `app/(sitio)/productos/` + `app/components/productos/*.jsx`. Archivo 900 en `app/fonts/` (sin
  precarga en /productos); logotipo de Boaz en `public/marca/`.
- Boaz: `app/(sitio)/boaz/`, `app/gym/` y `app/components/boaz/*` (tema `data-theme="boaz"` en `globals.css`,
  botón y campo propios, Ubuntu Mono y Archivo con precarga solo ahí).
- Tu negocio: `app/(sitio)/tu-negocio/` + `app/components/tu-negocio/*.jsx` (una plantilla para los giros con local y
  otra para los grandes); los datos de los giros viven en `app/lib/giros.js` y sus dibujos en `public/arte/giros/`.
- Layout, metadata y JSON-LD: `app/layout.jsx`. Barra: `app/header.jsx`. Pie: `app/Footer.jsx`.
- UI compartida: `app/components/ui/`; formularios: `app/components/forms/`.
- Copy hardcodeado en JSX con algunos arrays en `data.js`; no hay CMS.
- Logo: `app/components/ui/Logo.jsx` (se cambia por el SVG de
  `docs/sistema/components/Logo/logo-inline.svg`). Archivos del logo: `public/logo/`.

## Lotes

0 Lectura y plan · 1 Base · 2 Salas 1–4 · 3 Salas 5–7 + /nosotros + preguntas + cierre ·
4 Formulario y /saas · 5 Calidad (metas medibles). Carlos pasa el prompt de cada lote; el estado
vive en `docs/estado.md`.
