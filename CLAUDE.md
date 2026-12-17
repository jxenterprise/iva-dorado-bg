# CLAUDE.md · Calculadora De IVA Del 19% · Recepción · Hotel Dorado Plaza Bocagrande

Contexto para que cualquier chat futuro (de Claude u otra IA) retome este proyecto sin adivinar. **Se amplía, nunca se borra lo anterior.** Arriba está lo **VIGENTE**. Abajo del todo, en «📜 HISTORIA», queda sin cambios todo lo que se hizo antes de la v1.0.

> **Versión actual: v1.4** · actualizada el **jueves 17 dic 2026, 3:07 p. m.** (hora de Colombia). «Entrar» en pantalla sola, X roja, «Salir» y sesión de 5 min sin uso. Ver «🔐 Entrar y sesión (v1.4)». Imprimir y Excel desde la v1.3; historial **compartido** (D1 + PIN) desde la v1.2.
> Publicada en **https://calculador-iva-dorado-bg.pages.dev/** · Repo: **https://github.com/jxenterprise/iva-dorado-bg** (rama `main`).

## 🔢 REGLA DE VERSIONES (pedido de JX, 26 nov 2026)
- Cada actualización sube la versión: **v1.0 → v1.1 → v1.2 → …** El número lo decide JX; si no lo dice, se sube el segundo número en uno.
- En cada actualización se cambian estas **tres** cosas, con la fecha y la hora reales de Colombia (`date` del equipo: zona «SA Pacific», UTC−5):
  1. `sitio/index.html` → la línea `.encabezado__version`, debajo del título. ~~Ejemplo: `v1.0 · Actualizada el jueves 26 nov 2026, 10:15 a.&nbsp;m.`~~ **Desde la v1.3 (JX, 17 dic 2026: «solo deja la V.1… no es necesario colocar hora y fecha») la página muestra solo el número**, en la píldora dorada `.version`: `<span class="version">v1.4</span>`. La fecha y la hora siguen en README y CLAUDE.
     - El número del pie de la hoja impresa sale solo: `version()` en `app.js` lo lee de `.version`, así que basta con cambiar el HTML.
  2. `README.md` → la línea de versión arriba y la tabla «Versiones».
  3. `CLAUDE.md` → la línea «Versión actual» de arriba y «🗓️ Versiones» (qué cambió y por qué).

## De qué trata (v1.0)
- **Qué es:** herramienta interna de **una sola pantalla** (HTML + CSS + JS, sin librerías; **desde la v1.2 con un servidor pequeño**: Pages Functions en `functions/api/` + base **D1**, solo para el historial compartido). Recepción escribe el **valor de la reserva**, toca **Calcular** y la web da el **IVA del 19 %**, sin calculadora y sin equivocarse. Pedido de JX: «si lo hacemos mal nos toca pagar a nosotros el restante». Después JX lo dejó en: «solo quiero sacar el IVA del precio de la reserva… más nada».
- **Para quién:** recepción del Hotel Dorado Plaza **Bocagrande** (Cartagena). JX («Bro jx») y sus compañeros.
- **Cuenta:** IVA = valor × 19 %. Ej.: 1.425.000 → **270.750**. Si trae centavos, se cobra el **siguiente peso**: 1.252.601 × 19 % = 237.994,19 → **237.995** (nunca se cobra de menos).
- **Título:** «Calculadora De IVA Del 19%». El «19%» lo pone `app.js` desde `TARIFA`, junto y sin espacio, como lo escribió JX.
- **Crédito:** `Diseño y desarrollo: JX Enterprise` en el pie, con el formato de JX (`.footer-dev`, letras doradas). Desde la v1.1, «JX Enterprise» + maletín son enlace a https://jx-enterprise.pages.dev/ y llevan animación (ver «✨ Crédito animado»). El nombre es siempre **«JX Enterprise»**, ninguna variante (se unificó en todo el proyecto, también en la historia de abajo, por pedido de JX). Nunca «JX Studio».
- **Siempre en claro:** JX quitó el modo noche en la v1.0 («ya me arrepentí… eliminemos todo el código de eso»). No queda nada de ese código y `tema.js` se borró.
- **Proyectos hermanos:** Listado de reservas DP (misma sede, mismo diseño, misma privacidad; de ahí se copiaron logo, favicons, Karla y pantalla de carga), Manual de turnos y Web Check-in.
- **Dónde se publica:** Cloudflare Pages, proyecto **`calculador-iva-dorado-bg`** → **https://calculador-iva-dorado-bg.pages.dev/**. Se sube **solo la carpeta `sitio/`**. Antes estuvo en `visualizador-iva-dorado-bg.pages.dev`; Cloudflare no deja renombrar un `*.pages.dev`, así que se creó un proyecto nuevo.

## Reglas de trabajo con JX
- Tratarlo como **«Bro jx»**, en español informal.
- **Preguntar antes de construir** cualquier cosa nueva: todas las preguntas en una tanda, que se puedan seleccionar (AskUserQuestion), cada una con opciones, la recomendación de Claude («Dame lo mejor») y texto libre. Ante cualquier duda o cosa rara: preguntar, nunca improvisar.
- **Nunca inventar datos.** Lo que falte va `{POR CONFIRMAR}` y se lista aquí y en el README.
- Validar los datos con fuentes web actuales antes de afirmarlos (sobre todo lo tributario: la tarifa).
- **Privacidad (regla de JX para sus herramientas internas):** `meta robots noindex, nofollow, noarchive, nosnippet, noimageindex` + `meta referrer no-referrer`; **sin** `robots.txt`, `sitemap.xml`, `llms.txt`, Open Graph, `description`, `canonical`, JSON-LD, `_headers`, `404.html`, páginas legales ni banner de cookies (no hay cookies ni analítica).
- **Archivos:** solo html, css, js, img + `README.md` + `CLAUDE.md`. Los documentos van **fuera** de `sitio/`. Las pruebas no se entregan; las capturas y los scripts de prueba van en la carpeta temporal, **nunca dentro de `sitio/`**.
- Las cuentas se hacen solo en el navegador. ~~Nada se envía a internet~~ → **desde la v1.2 (aprobado por JX el 17 dic 2026)** al servidor solo va, para el historial compartido: valor, hora, quién calculó (y el PIN en la cabecera). Nunca datos del huésped.
- **Archivos (v1.2):** además de lo de arriba, `functions/api/*.js` (el servidor; fuera de `sitio/`, no se publica como archivo). Las tablas de la base las crea el propio código (`_comun.js → ESQUEMA`), para no dejar un `.sql` suelto. **No usar `wrangler.toml`**: el proyecto se configura desde el panel de Cloudflare, y un `wrangler.toml` lo reemplazaría.
- **Push (v1.2):** el trabajo de Claude en la nube va a la rama `claude/amazing-dijkstra-nppnw6` (vista previa en Cloudflare con la base de **pruebas**). A `main` solo se pasa con el permiso de JX.
- **GitHub:** se trabaja en esta carpeta local, que está enlazada a `origin` = `jxenterprise/iva-dorado-bg`, rama `main`. Se hace **commit** de cada cambio, pero el **push solo se hace cuando JX da el permiso** al final.
- **Ver la web mientras se edita:** se sirve `sitio/` con `python -m http.server 8765` y JX la ve **dentro de VS Code** con Ctrl+Shift+P → «Simple Browser: Show» → `http://localhost:8765/`.
- ⚠️ **No abrir archivos en el editor de JX** (`code -r archivo`) mientras se edita. El 26 nov 2026 se coló la palabra «creo » al inicio de `app.js` mientras JX escribía su mensaje, y eso rompió la página. Se detectó con la prueba y se arregló.
- Si el proxy devuelve 403: no reintentar ni rodearlo; reportar el host bloqueado.

## 🗄️ Historial compartido (v1.2, 17 dic 2026)
**Pedido de JX:** «se la implementamos en vivo… una D1 o mejor una Supabase? e historial que funcione». Respuestas de JX (AskUserQuestion, todas «Dame lo mejor» salvo el PIN):
| Decisión | Motivo |
|---|---|
| **D1 de Cloudflare** (no Supabase) | La web ya está en Pages y Turnos y el Editador de reservas ya usan D1. Supabase gratis se pausa tras 1 semana sin uso y deja la clave en la página. |
| **PIN de recepción** = el que dio JX por el chat (está **solo** como secreto `PIN` en Cloudflare, nunca en el repo). **5 fallos por IP → 15 min bloqueado** | JX: «PIN de recepción» y «te lo paso por aquí». El PIN es corto (4 cifras), por eso el freno. Ojo: todo el hotel sale por la misma IP; un bloqueo frena a todos 15 min (la calculadora sigue y lo pendiente se sube después). |
| **Quién calculó** en cada línea, de una **lista fija** (variable `NOMBRES`), escogido una vez por equipo; «Cambiar» arriba del valor | JX: «Nombre de quien calculó» + «Lista fija». **Nombres (los pasó JX con captura, 17 dic 2026):** Jampier Estrada, Yakeline Gil, Angie Dueñas, Cindy Meza, Daniel Bolaño, Jaime Valera. JX escribió «Jampier estrad», pero su captura dice «Jampier Estrada» y se usó esa. |
| **30 días**, **sin «Borrar historial»** (se quitó el botón y `confirmar()`/`#dlg-confirmar`) | JX: «30 días, sin borrar»: constancia ante reclamos. Lo viejo lo borra el servidor en cada envío. |
| **Sin internet:** la línea queda `p: true` («sin subir», rojo) y se sube sola (cada 30 s, al volver la red, al volver a la pestaña). **Lo que cada equipo tenía (v1.1, sin `id`) se sube una vez como «sin nombre»** | JX: «Guardar y subir después». |
| **Analítica apagada** (`web_analytics_tag` = null en el proyecto) | JX: «Quitarla». Se había activado el 17 dic 2026 ~00:01 (Col) en TODAS sus webs del hotel; solo se quitó aquí. Las demás siguen con analítica (se le avisó a JX). |

**Cómo funciona:**
- **Cloudflare (cuenta de JX):** D1 `calculador-iva-db` (id `742686ff-65bb-4331-82ce-c5bff4f5d938`) en **Production** y `calculador-iva-db-pruebas` (id `79fcc265-68df-4ea2-8cb2-11fec986f73f`) en **Preview**, las dos con binding `DB`. Variables: `PIN` (secreto, en las dos) · `NOMBRES` (Preview: «Ana Prueba, Luis Prueba»; Production: «Jampier Estrada, Yakeline Gil, Angie Dueñas, Cindy Meza, Daniel Bolaño, Jaime Valera»). Cambiar una variable exige volver a publicar (Retry deployment).
- **API** (`functions/api/`): `POST /api/entrar` → `{ nombres }` · `GET /api/historial[?desde=ms]` → `{ lineas:[{id,t,v,i,n}], hasta, inicio, nombres }` · `POST /api/historial {lineas:[{id,t,v,nombre}]}` → `{ guardados, rechazados, hasta }`. Todas con cabecera `X-Pin`. El servidor **recalcula el IVA** con `sitio/js/iva.js` (importado: la tarifa sigue en un solo lugar), rechaza nombres fuera de `NOMBRES` (salvo '') y valores fuera de 1…999.999.999.999, ignora lo de más de 30 días y lo de más de 10 min en el futuro. Respuestas con `Cache-Control: no-store` y `X-Robots-Tag: noindex`.
- **Tablas:** `calculos (id PK, t, v, i, nombre, cambiado)` con índices en `t` y `cambiado` · `intentos (ip PK, fallos, desde)`.
- **Lecturas baratas:** al abrir se bajan los 30 días; después solo `?desde=cursor` (filas con `cambiado >=`), para no gastar el límite gratis de D1 (5 M filas leídas/día; desde sep-2026 se corta al pasarlo).
- **Página** (`app.js`): módulos nuevos 9 «Servidor» (`api`, `subirPendientes`, `bajar`, `sincronizar`) y 10 «Entrar» (`acceso`, `abrirAcceso`, `pintarNombres`, `pintarQuien`). `localStorage`: `iva-dp-bg:historial` (copia + pendientes), `iva-dp-bg:acceso` ({pin, nombre, nombres}), `iva-dp-bg:cursor`, `iva-dp-bg:ultimo` ({id, v}: mismo valor seguido del mismo equipo = misma línea, misma `id`). 401 → «El PIN cambió» y se pide de nuevo.
- **Diseño** (en la v1.4 «Entrar» pasó a pantalla sola y «Cambiar» a «Salir»; ver «🔐»): sin componentes nuevos de otro estilo: el diálogo «Entrar» era `.dialogo` + `.campo__etiqueta` + `.acceso__pin` (copia del `#valor`, 58 px) + `.boton--primario/--secundario`; «Calcula: X · Cambiar» es `.nota` + `.enlace`; «sin subir» es `.historial__pendiente` (`--error`).

### Pruebas v1.2 (17 dic 2026, Wrangler 4.175 `pages dev` con D1 local + Chromium/Playwright, 2 equipos)
- **API (curl):** PIN bueno/malo, «quedan N», bloqueo a los 5 fallos (429 aun con el PIN bueno), IVA recalculado (1.425.000 → 270.750), nombre fuera de lista rechazado, lo de hace 40 días ignorado. `functions/` no se sirve como archivo.
- **Navegador (30 comprobaciones, 0 fallos):** pide PIN después de la rueda; Esc no cierra la primera vez; «PIN incorrecto. Te quedan 4 intentos.»; nombres como botones; historial viejo (v1.1) subido como «sin nombre» y lo de 40 días no; calcular sube con el nombre; mismo valor seguido = 1 línea; equipo B ve lo de A y A ve lo de B al revisar; sin internet → «sin subir» + nota, y al volver se sube solo; «Cambiar» con Cancelar/Esc; otro recepcionista con el mismo valor = línea nueva; PIN cambiado → «El PIN cambió» (se arregló que el aviso se borraba al terminar la rueda); 300/360/768/1440 px sin scroll de lado; botones ≥ 44 px; consola sin errores (salvo los 401 y «sin internet» provocados a propósito).
- **axe-core 4.10 (WCAG 2.2 AA + buenas prácticas):** 0 problemas (diálogo PIN, diálogo nombres, página con historial).
- **Vista previa real en Cloudflare** (rama de Claude, base de pruebas): las mismas 30 comprobaciones, **0 fallos**, consola sin errores. (Para repetirla hay que vaciar antes la base de pruebas: la prueba cuenta líneas desde cero.) La base de pruebas quedó vacía.
- **No probado:** Safari/Firefox.

## 🔐 Entrar y sesión (v1.4, 17 dic 2026)
**Pedido de JX** (con captura de la ventana del PIN encima de la calculadora): «el panel debería ser en una web aparte… que no salga el panel y eso juntos». Después: «si lo coloca mal le sale un modal muy bien diseñado con una X en rojo 360 y con el mismo diseño de la web… si la coloca bien entra pero no al calculador de IVA sino a donde pide quién está usando la web… hasta que no coloque el nombre no se le da ingreso… ese botón de cambiar no permita cambiar… la sesión se cierre automáticamente sola cada 5 minutos». Respuestas (AskUserQuestion):
| Decisión | Motivo |
|---|---|
| **Pantalla de entrada sola** (`<main id="entrada">`, con el logo, el título y la píldora de arriba); `#contenido` (calculadora + historial) escondido mientras tanto | JX: «Pantalla de entrada sola» (Dame lo mejor). Misma dirección, sin otra página. Es un `<main>` aparte para que siempre haya uno visible (axe). |
| **Sin PIN no se calcula** | JX: «No, primero el PIN». Cada cálculo queda con nombre. |
| PIN malo / 5 fallos → ventana `#dlg-pin-malo` (`.dialogo.alerta`): **X roja** (`--error`, fondo `--error-palido`) que **da una vuelta de 360°** (`alerta-giro`, 0,7 s; sin giro con «reducir movimiento»), «PIN incorrecto · Te quedan N intentos» o «Demasiados intentos · Espera 15 minutos», botón «Intentar otra vez» | Pedido literal de JX. «Sin internet» sigue en rojo debajo del campo (no es un PIN malo). |
| Con el PIN bueno **siempre** se pasa a «¿Quién está calculando?» y **no se entra sin escoger** (Esc no sirve) | Pedido de JX; JX: «En la misma pantalla de entrada». |
| Se quitó **«Cambiar»** (y su «Cancelar»); en su lugar **«Calcula: Nombre · Salir»** | JX: «no permita cambiar»; extras: «Botón Salir» + «Solo el nombre» (sin reloj de sesión). |
| **Sesión: 5 minutos SIN USO** (`SESION_MS` en `app.js`). Al cerrarse (o con «Salir») se borran **PIN y nombre** del equipo y se piden los dos otra vez, con la nota «La sesión se cerró sola: pasaron 5 minutos sin uso…» | JX: «5 min sin usarla» y «PIN y nombre otra vez» (las dos «Dame lo mejor»). |

**Cómo funciona:** `acceso.uso` (en `iva-dp-bg:acceso`) guarda la última vez que alguien tocó, escribió, hizo clic o movió la rueda (`usar()`, como mucho cada 10 s). `revisarSesion()` corre cada 10 s y al volver a la pestaña; también ve si otra pestaña cerró la sesión. Al abrir la página, una sesión con más de 5 min sin uso (o sin `uso`, de antes de la v1.4) ya está cerrada. `cerrarSesion(mensaje)` limpia el valor, borra `ultimo` y vuelve a «Entrar»; lo «sin subir» se queda y se sube en la próxima sesión. Un 401 (PIN cambiado) también cierra la sesión. **El servidor no cambió.**
- **Ojo:** cada sincronización con un PIN viejo (401) cuenta como fallo para el bloqueo de 15 min de esa conexión (ya pasaba desde la v1.2).

### Pruebas v1.4 (17 dic 2026, Wrangler `pages dev` + D1 local + Chromium/Playwright)
- **`e2e14` (39 comprobaciones, 0 fallos):** pantalla sola (logo y título sí; calculadora e historial no); PIN malo → ventana con X roja que gira, «Te quedan 4 intentos», «Intentar otra vez» vuelve al campo; PIN bueno → nombres, sin calculadora, Esc no entra; ya no hay «Cambiar» y «Salir» borra PIN y nombre; PIN cambiado → «El PIN cambió», PIN bueno → nombre otra vez; 6 min sin uso al abrir → pide PIN; con reloj simulado: usándola (clic a los 3 min) no se cierra a los 6 min, y a los 5 min sin uso se cierra sola con la nota; más todo lo de la v1.2 (2 equipos, sin internet, anchos 300–1440 px, botones ≥ 44 px, consola limpia).
- **`e2e13` (lo de la v1.3) repetido: 0 fallos.**
- **axe-core 4.10:** 0 problemas (pantalla PIN, ventana PIN malo, pantalla nombres, calculadora).
- **No probado:** Safari/Firefox.

## 🖨️ Imprimir y herramientas (v1.3, 17 dic 2026)
**Pedido de JX:** versión «solo V.1… más detallado y mejor visual», historial por días con cuántas veces se usó, «un botón bonito de imprimir con el mismo diseño web», escoger qué día, «la hoja de impresión tenga un buen diseño con el logo del hotel». Respuestas (AskUserQuestion):
| Decisión | Motivo |
|---|---|
| **Píldora dorada** `.version` con solo «v1.3» | JX: «Píldora dorada». |
| **«Imprimir este día»** (`.boton--primario.boton--chico`) **dentro de cada día**, junto a «Excel» | JX: «Botón en cada día» (un día por hoja, para no recargar). |
| Hoja: **turnos**, **total por recepcionista**, **firmas**, **hora de impresión** | JX: las cuatro + «3 turnos de 6 am a 2 pm y de 2 pm a 10 pm y de 10 pm a 6 am». |
| La noche cruza la medianoche → la hoja de un día (calendario) pone **«Turno noche 12:00–6:00 a. m.»** arriba (solo si hubo cálculos, nota «empezó el día anterior a las 10:00 p. m.») y **«Turno noche 10:00 p. m.–12:00 a. m.»** abajo (nota «sigue en la madrugada del día siguiente») | Así cada hoja es un día de calendario, igual que los desplegables, y nada se cuenta dos veces. |
| Extras: **filtrar por persona**, **Excel** (CSV `;` con BOM, abre directo en Excel en español), **copiar desde cada línea**, **buscar un valor** | JX los escogió. Excel es CSV porque no se usan librerías. |

**Cómo funciona:**
- **Hoja** (`#hoja`, al final del `<body>`): `imprimirDia(dia)` arma el HTML, pone `document.title = IVA_Recepcion_Bocagrande_<dia>` (nombre del PDF), espera el logo y llama `window.print()`; en `afterprint` devuelve el título y vacía `#hoja`. CSS sección 16: `.hoja { display:none }` en pantalla; en `@media print` se esconde todo lo demás. Mismos colores (variables), Karla en los títulos de sección. `tfoot` como `table-row-group` (si no, Chrome repite el total en cada página) y `.hoja__junto` no se parte.
- **Turnos:** `BLOQUES_TURNO` en `app.js` (módulo 11). La hora de Colombia la da `horaColombia(t)`.
- **Filtros:** `filtro {persona, buscar}`; con filtro los días se abren solos y la cabecera dice «N de M cálculos». La lista de personas sale de las líneas (solo quien tiene cálculos; «Sin nombre» al final). `firmaPintada` evita repintar si nada cambió (que no se cierre lo que se mira cada 30 s).
- **Excel:** `descargarExcel(lineas, archivo)`; columnas Fecha;Hora;Turno;Recepcionista;Valor de la reserva;IVA 19 %;Estado. Respeta filtro y búsqueda. Archivos: `IVA_Recepcion_Bocagrande_<dia>.csv` y `IVA_Recepcion_Bocagrande_30_dias_<dia>.csv`.
- **Diseño nuevo, todo con piezas que ya existían:** `.boton--chico` (44 px, píldora), `.buscar` (copia de `.valor__caja`, 50 px), `.personas` (botones primario/secundario con `aria-pressed`), `.historial__copiar`, `.historial-dia__acciones`.
- **Sin cambios en el servidor** (`functions/` igual que en la v1.2).

### Pruebas v1.3 (17 dic 2026, Wrangler `pages dev` + D1 local + Chromium/Playwright)
- **Navegador (`e2e13`, 0 fallos):** píldora «v1.3» sin fecha; hoy abierto y ayer cerrado con «6 cálculos»; copiar desde una línea (portapapeles real); buscar «1.425» → «2 de 6», «Nada coincide»; filtro por persona (6 botones: solo quienes tienen cálculos); Excel del día (nombre, BOM, contenido) y de 30 días; imprimir llama `print()` con el título del PDF, turnos en orden, total por recepcionista, firmas y pie; `afterprint` limpia; 300/360/768/1440 px sin scroll de lado; controles ≥ 44 px; consola sin errores.
- **PDF real (Chromium, carta):** 2 páginas; se arregló que «Total del día» salía repetido al partirse la tabla. Revisado en imagen.
- **axe-core 4.10 (WCAG 2.2 AA + buenas prácticas):** 0 problemas (historial abierto, con búsqueda, con filtro).
- **No probado:** Safari/Firefox, impresora física.

## 🖼️ REGLA DE IMÁGENES — SIEMPRE WebP
Todas las imágenes de este proyecto van en **WebP**, sin excepción. Cualquier foto nueva que JX entregue (JPG, PNG, HEIC, capturas, lo que sea) se **convierte a WebP de inmediato** antes de meterla al proyecto, conservando resolución y calidad originales, y se guarda en `img/`. Nunca dejar JPG/PNG en el proyecto ni entregar copias de respaldo en otros formatos.
**Única excepción técnica**: `favicon` (`.ico`/`.png`/`.svg`) y `apple-touch-icon.png`, porque ningún navegador soporta favicons en WebP.

> En este proyecto `img/` es `sitio/img/`. Hoy: `logo-dorado-plaza-recepcion-bocagrande.webp` (1200×878, transparente) + `favicon-dorado-plaza.svg`, `favicon-32.png`, `apple-touch-icon.png` (180×180).

## 🎨 REGLA DE DISEÑO — TODO LO NUEVO USA ESTE MISMO DISEÑO
Cualquier sección, componente, botón o página que se agregue a futuro debe usar **exactamente** el diseño de esta web: mismos colores, mismas tipografías, mismos tamaños, radios, sombras y espaciados, y los mismos patrones de componente que ya existen. **Nunca un diseño distinto.** Si algo no alcanza con lo que hay, preguntarle a JX antes de inventar.

**Ficha de diseño v1.0** (`sitio/css/estilos.css`; **los colores solo salen de variables**):
- **Un solo tema, claro** (`:root`, el mismo del Listado y del check-in): `--fondo #FBF8F1` · `--fondo-2 #F6EFE1` · `--fondo-borde #F1E9D8` (degradado con grano) · `--superficie #FFFDF8` · `--superficie-2 #FBF6EA` (caja del resultado y líneas del historial) · `--campo #FFFFFF` · `--linea #EFE4CD` · `--linea-2 #DCC9A3` · `--oro #D9B266` · `--oro-claro #EFCB80` · `--oro-palido #F8EDD3` · `--bronce #A87B3F` (el monto) · `--texto #6B5228` · `--texto-fuerte #3E2E14` · `--texto-suave #7F6435` · `--tinta #2E2414` · `--error #B03A2E` · botón dorado `--boton-oro` (degradado #F4D690 → #EFCB80 → #D9B266, borde #C99C57, letra `--texto-en-oro #3E2E14`). `theme-color #FBF8F1`. **Sin modo noche.**
- **Tipografías:** sistema (`--sistema`) para todo. **Karla** («Karla Dorado», woff2 propio) solo en los títulos de sección en mayúsculas, con espaciado `.2em` y líneas doradas («HISTORIAL»).
- **Tamaños:** cuerpo 16 px · h1 `clamp(23px, 6.4vw, 30px)` · versión 12.5 px · campo del valor 30 px negrita (26 px ≤ 380) · botón Calcular 54 px de alto, 17 px · monto del resultado `clamp(40px, 12.5vw, 60px)` 800 (`.resultado--largo`: `clamp(21px, 7.2vw, 48px)` cuando el IVA tiene 12 o más caracteres) · cabecera de día 15.5 px 750 · notas 12.5–14.5 px.
- **Radios:** tarjetas y desplegables de día 18 px · campo, botones y líneas del historial 14 px · resultado 16 px · diálogo 20 px · píldoras y flecha 999 px. **Sombras:** `--sombra` y `--sombra-boton`.
- **Espaciados:** márgenes 16 px (12 px ≤ 380) · tarjetas 16 px (20 px desde 520) · ancho máximo 640 px (680 px ≥ 1440).
- **Patrones de componente:** `.valor__caja` (campo grande con «$» y la ✕) · `.boton--primario.boton--ancho` (Calcular) · `.resultado` (etiqueta «IVA 19 %», monto grande, `.boton--secundario.boton--ancho` Copiar) · `.historial-dia` (`<details>` con `.historial-dia__cabeza`: fecha + «N cálculos · IVA total $ X» + flecha dorada que gira) · `.historial` (líneas) · `.enlace--peligro` · `<dialog class="dialogo">` · `.aviso` flotante · pantalla de carga «Trazo de oro» v2.1 (`data-fondo="vidrio"`).

## ✨ Crédito animado (v1.1, pedido de JX: «tiene que quedar exactamente así»)
**Regla de oro: solo se mueve el maletín. Las letras nunca se mueven; a ellas solo las cruza el brillo.** Es solo CSS (`estilos.css`, sección 11); `app.js` (módulo 10) únicamente la pausa.
- **HTML:** `.footer-dev` → `.footer-dev-txt` («Diseño y desarrollo:», texto normal) + `a.footer-dev-enlace` (`target="_blank" rel="noopener noreferrer"`, `title="Visita la web de JX Enterprise"`) → `.footer-dev-jx` («JX Enterprise» en **un solo** span, para que el brillo sea una sola franja) + `.footer-dev-maletin` (`aria-hidden`), sin espacios entre las etiquetas. La clase `.footer-dev-co` se borró.
- **Colores (variables en `:root`):** `--jx-oro` (#E8C86A → #C9A84C, **fijo**, sello de JX) · `--jx-texto #111` (el pie es claro) · `--jx-destello` (dorado muy claro **#FBE48E**, no blanco; se probó #FFF0B0 y las letras casi desaparecían) · `--jx-resplandor` / `--jx-resplandor-0` · `--jx-maletin` (SVG en `data:` usado como máscara, igual que `--grano`).
- **Ciclo de 10 s** (4 s con mouse o teclado, variable `--jx-ciclo`): ida 0–2 s, de derecha a izquierda; vuelta 5–6,9 s, de izquierda a derecha; el resto es pausa, con el brillo fuera.
- **Sincronía:** el brillo se mide en `em` desde la derecha, donde está el maletín, así que no depende del ancho de la letra de cada equipo. El texto y el maletín comparten `@keyframes jx-brillo`; `--jx-desfase` (1.1em = maletín .92 + espacio .18) alinea el texto. El centro del brillo pasa por el maletín a los **0,52 s** y a los **6,4 s**: ahí está el máximo de `jx-mecer` (18°, rebote 7°, vaivén 2,5°; menos de 0,9 s). Si se toca `jx-brillo`, hay que volver a cuadrar `jx-mecer` y `jx-iluminar`.
- **Ojo con el signo:** cuelga del asa (`transform-origin: 50% 0`), así que `rotate(18deg)` lo lleva a la **izquierda** y `rotate(-18deg)` a la **derecha**.
- **Ancho máximo del texto:** 10,3 em (medido: Segoe UI 8,85 · Arial 9,83 · Verdana 9,81). Si algún día el texto es más ancho, hay que alargar el `11.4em` de `jx-brillo`.
- **Reducir movimiento:** las animaciones están dentro de `prefers-reduced-motion: no-preference`; con «reducir» no existe ninguna.
- **Pausa:** `vigilarCredito()` (IntersectionObserver) pone `.footer-dev--pausa` cuando el pie no se ve. Sin JavaScript, la animación sigue.
- **Sin evento `visita_jx`:** esta web no tiene Google Analytics ni cookies (regla de privacidad).
- **Contraste:** el dorado JX sobre marfil es bajo (entre 1,3:1 y 1,9:1 aprox.; menos en el instante del brillo). Es decisión de marca de JX; «Diseño y desarrollo:» sí va casi negro.

## Decisiones vigentes (v1.0) y por qué
| Decisión | Motivo |
|---|---|
| Una sola pantalla: **Valor de la reserva** → **Calcular** (o Enter) → **IVA 19 %** + **Copiar** (con puntos) | JX: «solo una pantalla donde coloque el precio y saque el 19 %… más nada». Respuestas: «Botón Calcular + Enter» y «Un solo botón Copiar». |
| El resultado solo se ve después de Calcular y **se esconde al cambiar el valor** | Que nunca quede en pantalla el IVA de otro valor. |
| **Rueda de carga** («Trazo de oro», vidrio) **cada vez que se abre** (`data-inicio="siempre"`) y **cada vez que se calcula**: se llena de 0 a 100 % en 1,15 s, pausa 0,15 s y sale con su destello. Son **≈ 2,5 s en total** (medido: 2.485 ms) | JX: «que gire completo y se complete… que no demore mucho… 2.5 segundos solamente». Respuesta: «Cada vez que se abre». |
| **Siempre claro**, sin modo noche ni botón; se borró `js/tema.js` y todo el CSS de noche | JX: «mejor la web siempre en blanco… eliminemos todo el código de eso». |
| Título **«Calculadora De IVA Del 19%»** y debajo **«v1.0 · Actualizada el …»** | Pedido de JX (con la regla de versiones). |
| Pie: **«Diseño y desarrollo: JX Enterprise»** | Respuesta de JX: «Cambiar el crédito del pie». |
| **v1.1:** el crédito lleva enlace, maletín y brillo | Pedido de JX: el mismo resultado ya aprobado en otra de sus webs, hecho con el código de esta. |
| **Historial por días** en desplegables: **hoy abierto**, los días anteriores **cerrados**. Cada cabecera dice «Hoy · Jueves 26 nov 2026» (o «Ayer · …» o solo la fecha) + **cantidad de cálculos + IVA total del día**. Cada línea: IVA, valor de la reserva y hora exacta con segundos | JX: «que no se vaya a acumular… un desplegable cada que pasen los días». Respuestas: «7 días» y «Cantidad + total del IVA». |
| Se guardan los **últimos 7 días de calendario** (hoy y los 6 anteriores, hora de Colombia); lo más viejo se borra solo. Hay un tope de seguridad de 1.000 líneas | Respuesta de JX: «7 días». |
| Si se abre o cierra un día a mano, se respeta mientras la página esté abierta (se recuerda con el **clic** en la cabecera, no con el evento `toggle`, que también salta al repintar). A medianoche «Hoy» pasa a «Ayer» solo: se revisa cada minuto y **solo se repinta si cambió el día** | Que no se cierre ni se mueva lo que se está mirando. |
| **Animación suave al abrir y cerrar un día:** la flecha gira en 0,3 s; al abrir, las líneas bajan 6 px y aparecen en 0,3 s (`.historial-dia--animar`, solo cuando la persona lo abre). En Chrome/Edge 131+ además la caja crece y se encoge (`::details-content` + `interpolate-size`, dentro de `@supports`). Con «reducir movimiento» no se anima | JX: «siento que está muy seco al abrir el historial… una animación más suave pero no mucha». |
| Se mantienen: puntos al escribir, pegar con formatos, máximo 12 cifras, redondeo al siguiente peso, cuentas con enteros, logo, privacidad, ES5 | Son la base de la calculadora. |

## 🗂️ ÍNDICE DE ZONAS EDITABLES (v1.0)
| Zona (archivo → lugar) | Qué contiene | Se repite en |
|---|---|---|
| `index.html → .encabezado__version` | versión (desde la v1.3 solo el número, en `.version`; antes también fecha y hora) | README (versión y «Versiones») · CLAUDE («Versión actual» y «🗓️ Versiones») |
| `index.html → h1` | «Calculadora De IVA Del <span class="tarifa tarifa--junta">19%</span>» | `<title>` |
| `js/iva.js → TARIFA` | % de IVA (hoy 19; admite hasta 2 decimales) | la página lo pinta sola en todo `.tarifa` (título, resultado e historial). El `<title>` y el comentario «19%» del HTML se cambian a mano |
| `js/iva.js → MAX_DIGITOS` | máximo de cifras del valor (12) | mensajes «Máximo 12 cifras» (los arma app.js) |
| `js/app.js → LLENADO (1150 ms)`, `PAUSA (150 ms)` | cuánto dura la rueda (≈ 2,5 s con la salida del cargador) | comentario del cargador en `index.html`; README §2 |
| `js/app.js → DIAS_HISTORIAL (7)`, `MAX_HISTORIAL (1000)` | cuántos días se guardan | comentario de HISTORIAL en `index.html`; README §4 |
| **v1.2:** `js/app.js → DIAS_HISTORIAL (30)`, `MAX_HISTORIAL (5000)`, `REVISAR (30000 ms)`, `LOTE (200)` **y** `functions/api/_comun.js → DIAS_HISTORIAL (30)`, `MAX_FALLOS (5)`, `BLOQUEO_MS (15 min)`, `MAX_LOTE (200)` | días del historial compartido, cada cuánto se revisa, freno del PIN | **los dos `DIAS_HISTORIAL` deben ser iguales**; comentario de HISTORIAL en `index.html`; README §4 |
| **v1.4:** `js/app.js → SESION_MS (5 min)` | minutos sin uso antes de cerrar la sesión | texto «5 minutos» en `index.html` (pantalla Entrar) y en el mensaje de `revisarSesion()`; README §4 |
| **v1.3:** `js/app.js → BLOQUES_TURNO` | horas y nombres de los 3 turnos de la hoja impresa y del Excel | README §4 |
| **v1.2:** Cloudflare → `PIN` y `NOMBRES` | PIN de recepción y la lista de nombres | README §9 (cómo cambiarlos) |
| `js/app.js → DIAS`, `MESES`, `horaDe()`, `fechaDe()` | cómo se escriben día, fecha y hora en el historial | — |
| `index.html → .footer-dev` | crédito «JX Enterprise» + enlace + maletín | README §6 |
| `css/estilos.css → --jx-*` (sección 1) y `jx-*` (sección 11) | colores y tiempos del crédito animado | «✨ Crédito animado» de este archivo |

## 🧭 MAPA DEL CÓDIGO (v1.0)
**Archivos de `sitio/`:** `index.html` · `css/estilos.css` · `css/cargador-dorado(.min).css` · `css/fuentes/` (Karla + licencia OFL) · `js/iva.js` · `js/app.js` · `js/cargador-dorado(.min).js` · `img/` (logo WebP + favicons). **Ya no existe `js/tema.js`.**

### `sitio/index.html`
En el `<head>` van la privacidad (robots/referrer), `theme-color #FBF8F1`, los íconos, el `preload` de Karla, `cargador-dorado.min.css` y `estilos.css`; no hay ningún script en el head. `<html lang="es">`, sin `data-tema`. Primer elemento del `<body>`: el cargador, con `data-fondo="vidrio" data-auto="inicio" data-inicio="siempre" data-etiqueta="Calculadora de IVA" data-mensajes="Preparando la calculadora…"`. Cuerpo:
- **ENCABEZADO:** logo + h1 + `.encabezado__version`.
- **CALCULAR** (`.tarjeta`): `#valor`, `#btn-borrar`, `#valor-aviso`, `#btn-calcular`, `#resultado` (oculto hasta calcular: «IVA <span.tarifa>», `#res-monto`, `#btn-copiar`), `#res-lector` (aria-live).
- **HISTORIAL:** `#historial-vacio`, `#lista-historial` (`div.historial-dias`, donde app.js pinta un `<details>` por día) y `#historial-nota` con `#btn-borrar-historial`.
- **PIE:** crédito con enlace y maletín (v1.1). También están `#dlg-confirmar` y `#aviso`.
- Al final, con `defer`: `iva.js` y `app.js`.

### `sitio/css/estilos.css`
1 variables y letra (solo claro) · 2 base · 3 encabezado (+ `.encabezado__version`) · 4 secciones y tarjetas · 5 campo del valor · 6 botones (`.boton--ancho`) · 7 (quitada: opciones) · 8 resultado (`.resultado--largo`) · 9 historial (`.historial-dias`, `.historial-dia*`, animación `desplegar` y `::details-content`, `.historial`, `.historial__cobro/__valor/__meta`, `.historial__nota .enlace` de 44 px) · 10 (quitada: guía) · 11 pie y crédito · 12 diálogo y aviso · 13 (quitada: carga de noche) · 14 pantallas (520, 1000, 1440; ≤ 380) · 15 accesibilidad (hover, movimiento reducido).

### `sitio/js/iva.js` → `window.LogicaIVA` (también `module.exports` para probar en Node)
1 tarifa y límites (`TARIFA = 19`, `MAX_DIGITOS = 12`, `TARIFA_BP = 1900`) · 2 formato (`conPuntos`, `tarifaTexto` → «19 %» con espacio que no se parte) · 3 `leer(texto)` → `{ digitos, pesos, centavos, recortado }` · 4 `reformatear(crudo, cursor)` → `{ texto, cursor, digitos, recortado }` · 5 `calcular(valor)` → `{ valor, tarifa, iva, redondeado }` (enteros en diezmilésimas; centavos → siguiente peso).

### `sitio/js/app.js` (un IIFE, 11 módulos en orden)
1. **Utilidades:** `$`, `esc`, `cifras`, `puntos`.
2. **Almacén:** `leer`/`guardar` con prefijo `iva-dp-bg:` y respaldo en memoria.
3. **Hora de Colombia:** `horaDe` («9:30:04 p. m.», con segundos), `fechaDe` («Jueves 26 nov 2026»), `diaDe` («2026-11-26», para agrupar).
4. **Rueda:** `girar(mensaje, alSalir)` → `DoradoLoader.mostrar({motivo:'rueda'})`, luego `progreso()` de 0 a 100 en `LLENADO`, `PAUSA`, `alSalir()` y `ocultar({motivo:'rueda'})`. `girando` evita el doble clic.
5. **Campo del valor:** `aplicar` (usa `reformatear`), `beforeinput` (bloquea letras y comas, máximo 12 cifras, borrar sobre el punto), `input`, `paste` (usa `leer`), Enter = Calcular, Escape y la ✕ borran.
6. **Calcular:** `alCambiarValor` (habilita Calcular y esconde el resultado viejo) y `calcular` (blur, rueda «Calculando el IVA…», pinta, lector de pantalla, `registrar`).
7. **Copiar:** Clipboard API con respaldo `execCommand`.
8. **Historial por días:** líneas `{t, v, i}` (`entradaSana` recalcula el IVA desde el valor) · `podar` (7 días de calendario, tope 1000) · `registrar` (mismo valor seguido → solo se actualiza la hora) · `pintarHistorial` (agrupa por `diaDe`, «Hoy/Ayer», cantidad + IVA total, `open` según `abiertos[dia]` o hoy) · `click` en la cabecera: guarda `abiertos[dia]` y pone `.historial-dia--animar` (se quita en `animationend`) · borrar con confirmación.
9. **Confirmar y aviso:** `confirmar()` con `<dialog>`, `aviso()` flotante.
10. **Crédito (v1.1):** `vigilarCredito()` pausa la animación del pie cuando no se ve.
11. **Arranque:** pone la tarifa en `.tarifa` (en `.tarifa--junta` sin espacio: «19%»), revisa cada minuto si cambió el día (`diaPintado`) y solo entonces repinta, limpia el campo, eventos, rueda al entrar.

**`localStorage`:** solo `iva-dp-bg:historial`. La clave vieja `iva-dp-bg:ajustes` (tema) ya no se usa. La pantalla de carga usa `sessionStorage` (`dorado-loader:*`).

### Pruebas v1.0 (26 nov 2026, Node + Edge/Playwright sobre `sitio/` en local)
- **Cuentas:** 300.001 valores comparados con una referencia exacta (BigInt): 0 diferencias. 1.425.000 → 270.750; 1.252.601 → 237.995; 999.999.999.999 → 190.000.000.000.
- **Página:**
  - Título, versión y pie «JX Enterprise» correctos.
  - Fondo claro aun a las 9:30 p. m. (sin `data-tema`, `theme-color #FBF8F1`).
  - Rueda: 2.485 ms al entrar y 2.487 ms al calcular. El resultado está oculto mientras gira y al cambiar el valor.
  - Funcionan Enter y Copiar (portapapeles real).
- **Historial con 8 líneas en 6 días distintos:**
  - Agrupa en 4 días, porque lo de hace 7 y 10 días se borra solo. Hoy queda abierto, el resto cerrado, y la cantidad y el IVA total son correctos.
  - Un cálculo nuevo entra en «Hoy».
  - Si se abre «Ayer» y se cierra «Hoy», se respeta al calcular otra vez.
  - Al pasar la medianoche, «Hoy» pasa a «Ayer» y se borra el día que cumple 7.
  - Las cabeceras miden 69 px y se usan con el teclado.
  - **Animación:** al abrir, la caja pasa de 71 a 286 px y la opacidad de 0,4 a 1 en unos 0,3 s; al cerrar se encoge igual de suave. La clase se quita al terminar y no se repite al calcular. Con «reducir movimiento» abre sin animación.
- **Anchos 300, 320, 360, 414, 768, 1024, 1440 y 1920 px:** sin scroll de lado y nada se sale de la pantalla, con el IVA máximo y todos los días abiertos.
- **Accesibilidad (axe-core 4.10, WCAG 2.2 AA + buenas prácticas):** 0 problemas, después de pasar el total del día de bronce a `--texto-fuerte` por contraste. **Consola:** 0 errores.

### Pruebas v1.1 (2 dic 2026, Edge/Playwright sobre `sitio/` en local)
- **Animación congelada en 16 momentos, con capturas:** 0,5 s, maletín iluminado y a la izquierda (17,4°); 0,8–1,5 s, brillo por las letras hacia la izquierda; 6,2 s, por «Enterprise»; 6,4 s, maletín iluminado y a la derecha (18°). Las 5 capturas de pausa son idénticas byte a byte: ninguna letra iluminada.
- **Mouse y teclado:** el ciclo pasa a 4 s y las 5 animaciones quedan en el mismo instante. Contorno fino `--bronce` con el teclado. El enlace abre en otra pestaña con `window.opener` nulo.
- **Pausa, reducir movimiento y sin JavaScript:** fuera de pantalla se pausan las 5 a la vez y luego siguen; con «reducir» hay 0 animaciones; sin JavaScript se anima.
- **Anchos 300, 320, 360, 414, 768, 1024, 1440 y 1920 px:** una sola línea y sin scroll de lado. La calculadora sigue igual (1.425.000 → 270.750). **Consola:** 0 errores.
- No se repitió axe-core ni se probó en Safari o Firefox.

## `{POR CONFIRMAR}` pendientes
0. ~~**(v1.2) Los nombres de recepción**~~ ✅ cargados en `NOMBRES` (Production) el 17 dic 2026.
0. ~~**(v1.2 + v1.3) Permiso de JX para pasar a `main`**~~ ✅ **Dado el jue 17 dic 2026, 2:50 p. m.** («SI SI TIENES LA AUTORIZACION subelo todo pero antes documentas»). Se pasaron a `main` y se publicaron en la dirección real.
1. ~~**Permiso para subir a GitHub**~~ ✅ **Resuelto (visto el 2 dic 2026):** la cuenta activa de `gh` en este equipo es jxenterprise, con permiso de escritura. Antes, con Jampier-Developer, daba 403.
2. **El repo de GitHub es público:** se recomendó volverlo privado (por la regla de privacidad).
3. ~~**Cómo publica Cloudflare**~~ ✅ **Resuelto (2 dic 2026):** el proyecto está conectado a GitHub (check «Cloudflare Pages» en cada commit) y se publica solo con cada push a `main`.
4. **Si el sistema del hotel (o el datáfono) acepta los puntos** al pegar (hoy Copiar los pone).
5. **Tarifa:** 19 % vigente a nov-2026. Seguir el proyecto de Ley de Rescate Económico (Hacienda estudia bajar la tarifa general a 18 % o 17 %). Si cambia, se cambia `TARIFA` en `js/iva.js`, más el `<title>` y el comentario del h1 en `index.html`.
6. Qué revisa el hotel para dejar exento a un extranjero: ya no aplica en la página (solo calcula el 19 %), pero queda como referencia en el README §5.

## Fuentes
Tarifa general 19 % (Estatuto Tributario, art. 468): https://actualicese.com/estatutotributario/468-2/ · Exención a no residentes (ET art. 481 lit. d) reglamentada por el Decreto 297 de 2016: https://normograma.dian.gov.co/dian/compilacion/docs/decreto_0297_2016.htm · DIAN Oficio 4716 de 2024: https://normograma.dian.gov.co/dian/compilacion/docs/oficio_dian_4716_2024.htm · Proyecto de Ley de Rescate Económico (INCP, nov-2026): https://incp.org.co/publicaciones/infoincp-publicaciones/impuestos/2026/11/gobierno-nacional-radico-en-el-congreso-proyecto-de-ley-de-rescate-economico/ · Anato y la exención del turismo receptivo (Vanguardia, 25 nov 2026): https://www.vanguardia.com/colombia/2026/11/25/anato-pide-mantener-la-exencion-del-iva-al-turismo-receptivo/ · Medidas que estudia Hacienda (La FM): https://www.lafm.com.co/economia/ley-de-rescate-economico-hacienda-evalua-sobretasa-de-renta-e-iva-a-alquileres-turisticos-417490 · Cloudflare Pages · Known issues (no se puede cambiar el `*.pages.dev`): https://developers.cloudflare.com/pages/platform/known-issues/ · Cloudflare Pages · Direct Upload: https://developers.cloudflare.com/pages/get-started/direct-upload/ · Google · noindex: https://developers.google.com/search/docs/crawling-indexing/block-indexing

## 🗓️ Versiones (fecha y hora de Colombia)
| Versión | Fecha y hora | Qué cambió |
|---|---|---|
| **v1.4** | **jue 17 dic 2026, 3:07 p. m.** | «Entrar» en pantalla sola (sin la calculadora detrás; sin PIN no se calcula). PIN malo → ventana con X roja que gira 360°. Con el PIN bueno siempre se escoge el nombre. Se quitó «Cambiar»; ahora «Salir». Sesión de 5 minutos sin uso: pide PIN y nombre otra vez. Ver «🔐 Entrar y sesión (v1.4)». |
| **v1.3** | **jue 17 dic 2026, 2:47 p. m.** | Versión en píldora dorada, solo el número. «Imprimir este día» con hoja propia (logo, totales, turnos 6–2/2–10/10–6, total por recepcionista, firmas, hora de impresión). Excel por día y de 30 días. Filtrar por persona, buscar un valor, copiar desde cada línea. Ver «🖨️ Imprimir y herramientas (v1.3)». |
| **v1.2** | **jue 17 dic 2026, 2:31 p. m.** | Historial **compartido** (D1 + Pages Functions) con PIN de recepción, quién calculó, 30 días sin borrar y cola «sin subir» sin internet; lo viejo de cada equipo se subió como «sin nombre». Se quitó «Borrar historial» y el diálogo de confirmar. Analítica de Cloudflare apagada en el proyecto. Ver «🗄️ Historial compartido (v1.2)». |
| **v1.1** | **mié 2 dic 2026, 9:27 a. m.** | Crédito del pie con enlace a https://jx-enterprise.pages.dev/, maletín y brillo sincronizados (ver «✨ Crédito animado»). Se borró `.footer-dev-co`. El nombre viejo de la marca se cambió por «JX Enterprise» en `index.html` (comentario) y en este archivo. JX pidió documentar y subir. |
| **v1.0** | **jue 26 nov 2026, 10:22 a. m.** | Una sola pantalla: valor → Calcular → IVA 19 % + Copiar. Rueda de carga al entrar y al calcular (≈ 2,5 s). Título «Calculadora De IVA Del 19%» con la versión debajo. Siempre clara (se borró el modo noche y `tema.js`). Pie «JX Enterprise». Historial por días en desplegables (hoy abierto), 7 días, con cantidad e IVA total por día y hora exacta por cálculo, y animación suave al abrir y cerrar. Probada completa. |
| (antes de v1.0) | 26 nov 2026, en la mañana | Versión inicial: 2 casos (Solo IVA / Alojamiento + IVA), Colombiano/Extranjero, guía, modo noche negro, historial de 24 h. Después hubo un paso intermedio («v2» en la historia de abajo) que se convirtió en la v1.0. |

**Otros hechos del 17 dic 2026:**
- **3:10 p. m.:** JX autorizó publicar la **v1.4** («si si documenta y súbela»). Se pasó a `main` (avance directo, sin conflictos) y Cloudflare la publicó en la dirección real. Antes se probó en la vista previa (39/39) y la base de pruebas quedó vacía. Al publicarla, cada equipo pide PIN y nombre una vez.
- **2:50 p. m.:** JX autorizó publicar. La rama `claude/amazing-dijkstra-nppnw6` (v1.2 + v1.3, PR #1) se pasó a `main` sin conflictos (avance directo) y Cloudflare la publicó en https://calculador-iva-dorado-bg.pages.dev/ con la base **real** (`calculador-iva-db`) y los 6 nombres de recepción.
- La base de **pruebas** quedó vacía. En la base real cada equipo, al entrar con el PIN, sube una vez lo que tenía guardado (como «sin nombre»).

**Otros hechos del 26 nov 2026:**
- Se revisó la web publicada (era idéntica a `sitio/`).
- Se creó el proyecto nuevo de Cloudflare `calculador-iva-dorado-bg`.
- La carpeta local se enlazó con GitHub. El push está pendiente del permiso.

---

# 📜 HISTORIA — todo lo anterior a la v1.0 (NO VIGENTE, se guarda tal cual)
> Aquí abajo está el CLAUDE.md como quedó antes de la v1.0. Lo que en esta historia se llama «v2» es el paso intermedio que, con los ajustes de las 10 a. m. (siempre claro, historial por días, JX Enterprise, título y versión), pasó a ser la **v1.0**. Si algo de aquí contradice lo de arriba, **manda lo de arriba**.

### De qué trata

- **Qué es:** herramienta interna de una sola página (HTML + CSS + JS, sin servidor ni librerías) para que recepción saque el **IVA del 19 %** sin calculadora y sin equivocarse. Pedido de JX: «si lo hacemos mal nos toca pagar a nosotros el restante». Se escribe el valor (los puntos de miles se ponen solos: `1.252.600`) y la web da lo que hay que cobrar.
- **Para quién:** recepción del Hotel Dorado Plaza **Bocagrande** (Cartagena). JX («Bro jx») y sus compañeros.
- **Los casos (palabras de JX):**
  - **Solo IVA** (el normal): la reserva ya está pagada; al huésped **colombiano** se le cobra **solo el IVA**, «nada más» (no se suma el valor). Ej.: 1.425.000 × 19 % = **270.750**.
  - **Alojamiento + IVA**: cuando el huésped paga el alojamiento en el hotel (tipo **Booking**): colombiano = alojamiento + IVA (1.425.000 + 270.750 = **1.695.750**); **extranjero = solo el alojamiento** (1.425.000).
  - **Extranjero no residente**: no paga IVA (Solo IVA → **$ 0**).
- **Centavos (JX):** si el IVA trae centavos se cobra el **siguiente peso**: 237.994,19 → **237.995** (redondeo hacia arriba, para nunca cobrar de menos).
- **Crédito:** `Diseño y desarrollo: JX Enterprise` en el pie de la web, con el formato exacto (`.footer-dev`), igual que en el Listado de reservas. Nunca «JX Studio».
- **Proyectos hermanos:** Listado de reservas DP (misma sede, mismo diseño, misma privacidad; de ahí se copiaron logo, favicons, Karla y pantalla de carga), Manual de turnos y Web Check-in.
- **Dónde se publica:** Cloudflare Pages, proyecto **`calculador-iva-dorado-bg`** → **https://calculador-iva-dorado-bg.pages.dev/** (confirmada por JX el 2026-11-26). Se sube **solo la carpeta `sitio/`**. Antes estuvo en `https://visualizador-iva-dorado-bg.pages.dev/`. Cloudflare no deja renombrar un `*.pages.dev`, así que para cambiar el nombre se creó un proyecto nuevo. El plan inicial de llamarla `iva-dp-bg` nunca se usó.

### Reglas de trabajo con JX

- Tratarlo como **«Bro jx»**, en español informal.
- **Preguntar antes de construir** cualquier cosa nueva: todas las preguntas en una tanda, que se puedan seleccionar (AskUserQuestion), cada una con opciones, la recomendación de Claude («Dame lo mejor») y texto libre. Ante cualquier duda o cosa rara: preguntar, nunca improvisar.
- **Nunca inventar datos.** Lo que falte va `{POR CONFIRMAR}` y se lista aquí y en el README.
- Validar los datos con fuentes web actuales antes de afirmarlos (sobre todo lo tributario: la tarifa y la exención).
- **Privacidad (regla de JX para sus herramientas internas):** `meta robots noindex, nofollow, noarchive, nosnippet, noimageindex` + `meta referrer no-referrer`; **sin** `robots.txt`, `sitemap.xml`, `llms.txt`, Open Graph, `description`, `canonical`, JSON-LD, `_headers`, `404.html`, páginas legales ni banner de cookies (no hay cookies ni analítica).
- **Archivos:** solo html, css, js, img + `README.md` + `CLAUDE.md`. Los documentos van **fuera** de `sitio/`. Las pruebas no se entregan.
- Las cuentas se hacen solo en el navegador; **nada se envía a internet**.
- Nombres de entregables descriptivos con guion bajo. Usa la marca de una organización real (su empleador): se entrega **como archivo** (ZIP), no se publica como Artifact.
- Si el proxy devuelve 403: no reintentar ni rodearlo; reportar el host bloqueado.

### 🖼️ REGLA DE IMÁGENES — SIEMPRE WebP
Todas las imágenes de este proyecto van en **WebP**, sin excepción. Cualquier foto nueva que JX entregue (JPG, PNG, HEIC, capturas, lo que sea) se **convierte a WebP de inmediato** antes de meterla al proyecto, conservando resolución y calidad originales, y se guarda en `img/`. Nunca dejar JPG/PNG en el proyecto ni entregar copias de respaldo en otros formatos.
**Única excepción técnica**: `favicon` (`.ico`/`.png`/`.svg`) y `apple-touch-icon.png`, porque ningún navegador soporta favicons en WebP.

> En este proyecto `img/` es `sitio/img/`. Hoy: `logo-dorado-plaza-recepcion-bocagrande.webp` (1200×878, transparente) + `favicon-dorado-plaza.svg`, `favicon-32.png`, `apple-touch-icon.png` (180×180).

### 🎨 REGLA DE DISEÑO — TODO LO NUEVO USA ESTE MISMO DISEÑO
Cualquier sección, componente, botón o página que se agregue a futuro debe usar **exactamente** el diseño de esta web: mismos colores, mismas tipografías, mismos tamaños, radios, sombras y espaciados, y los mismos patrones de componente que ya existen. **Nunca un diseño distinto.** Si algo no alcanza con lo que hay, preguntarle a JX antes de inventar.

**Ficha de diseño de este proyecto** (`sitio/css/estilos.css`; **los colores solo salen de variables**, así el modo noche funciona solo):
- **Claro** (`:root`, el mismo del Listado y del check-in): `--fondo #FBF8F1` · `--fondo-2 #F6EFE1` · `--fondo-borde #F1E9D8` (degradado con grano) · `--superficie #FFFDF8` · `--superficie-2 #FBF6EA` (caja del resultado) · `--campo #FFFFFF` · `--linea #EFE4CD` · `--linea-2 #DCC9A3` · `--oro #D9B266` · `--oro-claro #EFCB80` · `--oro-palido #F8EDD3` · `--bronce #A87B3F` (el monto) · `--texto #6B5228` · `--texto-fuerte #3E2E14` · `--texto-suave #7F6435` · `--tinta #2E2414` · `--error #B03A2E` · `--s-verde #2F9E5B` · `--s-gris #B4A281` · botón dorado `--boton-oro` (degradado #F4D690 → #EFCB80 → #D9B266, borde #C99C57, letra `--texto-en-oro #3E2E14`).
- **Modo noche = NEGRO DE VERDAD** (`html[data-tema="oscuro"]`, pedido literal de JX: «quiero que sea un color negro oscuro de verdad, no como el que venimos trabajando»): `--fondo #000000` (liso, sin degradado ni grano) · `--superficie #0D0D0D` · `--superficie-2 #141414` · `--campo #050505` · `--linea #232323` · `--linea-2 #3A3A3A` · `--oro #D9B266` · `--oro-palido rgba(217,178,102,.13)` · `--bronce #E2BE72` (el monto) · `--texto #D4D4D4` · `--texto-fuerte #FFFFFF` · `--texto-suave #A3A3A3` · `--tinta #FFFFFF` · `--error #FF8A7A` · `--s-verde #46C27A` · `theme-color #000000`. Grises **neutros** (nada café) + el dorado de la marca. La pantalla de carga también va en negro (sección 13). **No usar este negro en las otras webs sin que JX lo pida.**
- **Tipografías:** sistema (`--sistema`) para todo; **Karla** («Karla Dorado», woff2 propio) solo en los títulos de sección en mayúsculas con espaciado `.2em` y líneas doradas.
- **Tamaños:** cuerpo 16 px · campo del valor 30 px negrita (26 px ≤ 380) · monto del resultado `clamp(40px, 12.5vw, 60px)` 800 · nombre de cada opción 16.5 px 750 · notas 12.5–14 px · h1 `clamp(23px, 6.4vw, 30px)`.
- **Radios:** tarjetas 18 px · campo 14 px · opciones y botones 14 px · resultado 16 px · diálogo 20 px · píldoras 999 px. **Sombras:** `--sombra` (en noche, ninguna) y `--sombra-boton`.
- **Espaciados:** márgenes 16 px (12 px ≤ 380) · tarjetas 16 px (20 px desde 520) · ancho máximo 640 px (680 px ≥ 1440).
- **Patrones de componente:** `.opciones` + `.opcion` (radios de verdad pintados como 2 botones grandes; el escogido en dorado) · `.valor__caja` (campo grande con «$» y la ✕ de borrar) · `.resultado` (etiqueta en mayúsculas, monto grande, detalle de la cuenta, «IVA exacto» cuando hubo redondeo, botones Copiar y Sin puntos; `data-estado` vacio/cero/listo; brillo dorado al cambiar de botón) · `.historial` · `.guia` (puntos verde / aro gris / dorado) · `.boton--primario/--secundario/--chico` · `.boton-mini` (tema) · `.enlace--peligro` · `<dialog class="dialogo">` · `.aviso` flotante · pantalla de carga «Trazo de oro» v2.1 (`data-fondo="vidrio"`).
- **Modo de diseño usado:** 2 — identidad Dorado Plaza (la misma de las otras webs de recepción), con el modo noche negro que pidió JX.

### v2 · Las respuestas de JX y las decisiones (2026-11-26) — (paso intermedio, ya no vigente)

| Decisión | Motivo |
|---|---|
| Una sola pantalla: **Valor de la reserva** → botón **Calcular** (o Enter) → **IVA 19 %** + **Copiar** | JX: «solo quiero sacar el IVA del precio de la reserva… más nada». Respuestas a las preguntas: «Botón Calcular + Enter» y «Un solo botón Copiar» (con puntos). |
| El resultado solo se ve después de Calcular y **se esconde al cambiar el valor** | Que nunca quede en pantalla el IVA de otro valor. |
| **Rueda de carga** («Trazo de oro», vidrio) **cada vez que se abre** (`data-inicio="siempre"`) y **cada vez que se calcula**: se llena 0 → 100 % en 1,15 s, pausa 0,15 s y sale con su destello ≈ **2,5 s en total** (medido: 2.485 ms) | JX: «que gire completo y se complete… que no demore mucho… 2.5 segundos solamente». Respuesta: «Cada vez que se abre». |
| Modo noche **automático sin botón** (6 p. m.–6 a. m.); `tema.js` ya no lee ajustes guardados | Respuesta de JX: «Automático sin botón». |
| **Historial**: una línea por cada Calcular (mismo valor seguido → solo actualiza la hora); muestra **IVA**, **valor de la reserva**, **día y fecha** («Jueves 26 nov 2026») y **hora exacta con segundos** («10:00:13 a. m.», hora Colombia). 24 h, máx. 30, solo en el equipo; «Borrar historial» con confirmación | JX: «agreguemos más información: la fecha, el día, la hora exacta». |
| Se mantienen: puntos al escribir, pegar con formatos, máx. 12 cifras, redondeo al siguiente peso, cuentas con enteros, logo, h1, crédito JX, privacidad | Son la base de la calculadora (no son botones ni texto extra). |

### v1 · Las respuestas de JX y las decisiones (y por qué) — HISTORIA (reemplazada por la v2)

| Decisión | Motivo |
|---|---|
| 2 botones: **Solo IVA** (arranca aquí) / **Alojamiento + IVA**; y **Colombiano** / **Extranjero** | JX explicó los dos casos y pidió «2 botones o 2 opciones… dame lo mejor». |
| Al abrir siempre arranca en Solo IVA + Colombiano y con el campo vacío (no se guarda el último botón) | Que nadie herede el ajuste del turno anterior y cobre mal. |
| Solo IVA + Extranjero → $ 0 y no deja copiar; Alojamiento + IVA + Extranjero → solo el alojamiento | Regla de JX: «si son extranjeros solo el precio del alojamiento». |
| Redondeo: centavos → **siguiente peso** (hacia arriba) y debajo «IVA exacto: 237.994,19 → se cobra 237.995» | Respuesta de JX (237.994,19 → 237.995): nunca cobrar de menos. Se muestra el exacto para que nadie dude. |
| Cuentas con **números enteros** (valor × 1900, en diezmilésimas de peso), no con decimales | Exactas por construcción, hasta 999.999.999.999. Comparadas con una referencia exacta (BigInt) en 210.001 valores. |
| Tarifa en **un solo lugar** (`js/iva.js → TARIFA = 19`); la página la toma de ahí (`.tarifa`) | La tarifa vigente es 19 %, pero hay un proyecto de ley en el Congreso (Ley de Rescate Económico, radicado en nov-2026) que toca el IVA del turismo. |
| Puntos de miles **mientras se escribe**, sin que salte el cursor; borrar sobre un punto borra la cifra de al lado; pegar acepta «$ 1.425.000», «1,252,600.50»… (los centavos pegados se quitan y se avisa); máximo 12 cifras | Pedido de JX («que se colocaran los puntos automáticamente»). Teclado de números en el celular (`inputmode="numeric"`). |
| Copiar con puntos (`270.750`) y **Sin puntos** (`270750`) | «Dame lo mejor» + «Copiar con un toque»: para WhatsApp y para sistemas que no aceptan puntos. |
| Historial del turno: 24 h, máx. 30, solo en el equipo. Se guarda **solo** cuando el valor se queda quieto 2,5 s (o al salir de la página); si se sigue escribiendo o se cambia de botón con el mismo valor en menos de 90 s, se actualiza esa línea; **copiar o Enter** lo confirman | «Dame lo mejor»: que quede registro sin llenarlo de pedacitos. |
| Guía corta «A quién se le cobra» (colombianos y extranjeros residentes sí; no residentes exentos si cumplen requisitos de la DIAN; ante la duda, el jefe de turno) | JX: «Dame lo mejor». No se listan requisitos que no estén confirmados por el hotel. |
| Modo noche automático 6 p. m.–6 a. m. + manual, en **negro puro** | Extras de JX (y su pedido del negro de verdad). |
| Pantalla de carga solo la **primera vez de la sesión**; el cálculo es al instante | JX: «Dame lo mejor». No hace esperar en recepción. |
| Web aparte para Recepción Bocagrande, privada, en Cloudflare | JX: «Dame lo mejor». |
| ES5 (sin flechas, `let/const` ni `?.`) | Funciona en los computadores viejos de recepción. |

### 🗂️ ÍNDICE DE ZONAS EDITABLES (v2 — paso intermedio, ya no vigente)

| Zona (archivo → lugar) | Qué contiene | Se repite en |
|---|---|---|
| `js/iva.js → TARIFA` | % de IVA (hoy 19; admite hasta 2 decimales) | la página lo pinta sola en todo `.tarifa` (resultado e historial) |
| `js/iva.js → MAX_DIGITOS` | máximo de cifras del valor (12) | mensajes «Máximo 12 cifras» (los arma app.js) |
| `js/app.js → LLENADO (1150 ms)`, `PAUSA (150 ms)` | cuánto dura la rueda (≈ 2,5 s con la salida del cargador) | comentario del cargador en `index.html`; README §2 |
| `js/app.js → MAX_HISTORIAL (30)`, `HORAS_HISTORIAL (24)` | reglas del historial | README §4 |
| `js/app.js → DIAS`, `MESES`, `horaDe()`, `fechaDe()` | cómo se escriben día, fecha y hora en el historial | — |
| `index.html` | ENCABEZADO (logo, h1) · CALCULAR (`#valor`, `#btn-borrar`, `#valor-aviso`, `#btn-calcular`, `#resultado` con `#res-monto` y `#btn-copiar`, `#res-lector`) · HISTORIAL (`#historial-vacio`, `#lista-historial`, `#historial-nota`, `#btn-borrar-historial`) · PIE (crédito exacto) · `#dlg-confirmar` · `#aviso` | — |

**Datos que se repiten (v2):** el modo noche (18:00–6:00) en `js/tema.js` **y** `app.js → temaDeLaHora()`; `theme-color` (#FBF8F1 / #000000) en `index.html`, `tema.js` y `app.js → aplicarTema()`.

### 🗂️ ÍNDICE DE ZONAS EDITABLES (v1 — historia)

| Zona (archivo → lugar) | Qué contiene | Se repite en |
|---|---|---|
| `js/iva.js → TARIFA` | % de IVA (hoy 19; admite hasta 2 decimales) | la página lo pinta sola en todo `.tarifa` y en las etiquetas; los textos fijos de ejemplo («237.994,19 → 237.995») de la guía en `index.html` |
| `js/iva.js → MAX_DIGITOS` | máximo de cifras del valor (12) | mensajes «Máximo 12 cifras» (los arma app.js) |
| `js/app.js → TEXTOS_CAMPO` | etiqueta y ayuda del campo en cada caso | — |
| `js/app.js → pintar()` | textos del resultado (etiquetas, detalle, «IVA exacto») | `#res-etiqueta` inicial en `index.html` |
| `js/app.js → MAX_HISTORIAL (30)`, `HORAS_HISTORIAL (24)`, `ESPERA_GUARDADO (2500 ms)`, `VENTANA_MISMO (90 s)` | reglas del historial | `#historial-vacio` en `index.html`; texto de `#historial-nota-texto` (lo pone app.js) |
| `index.html` | ENCABEZADO (logo, h1, subtítulo, `#btn-tema`) · CALCULAR (`input[name=modo]`: `#modo-iva`, `#modo-alojamiento`; `input[name=huesped]`: `#huesped-colombiano`, `#huesped-extranjero`; `#valor`, `#btn-borrar`, `#valor-ayuda`, `#valor-aviso`; `#resultado`: `#res-etiqueta`, `#res-monto`, `#res-detalle`, `#res-exacto`, `#btn-copiar`, `#btn-copiar-sin`; `#res-lector`) · HISTORIAL (`#lista-historial`, `#historial-nota`, `#btn-borrar-historial`) · GUÍA (`.guia`) · PIE (notas + crédito exacto) · `#dlg-confirmar` · `#aviso`. Cada bloque tiene su comentario «Qué es / Depende de». | — |

**Datos que se repiten en el código:** el modo noche automático (18:00–6:00) está en `js/tema.js` **y** en `app.js → temaEfectivo()`; `theme-color` (#FBF8F1 / #000000) en `index.html`, `tema.js` y `app.js → aplicarTema()`; el prefijo `iva-dp-bg:` en `tema.js` y `app.js`. Si cambia uno, cambiar todos.

### 🧭 MAPA DEL CÓDIGO (v2 — paso intermedio, ya no vigente)

- **`sitio/index.html`:** `<head>` igual que la v1. Cargador: `data-fondo="vidrio" data-auto="inicio" data-inicio="siempre" data-etiqueta="Calculadora de IVA" data-mensajes="Preparando la calculadora…"` (sin `data-minimo`: el tiempo lo maneja app.js). Cuerpo: encabezado (logo + h1) · tarjeta con el campo, **Calcular** y `#resultado` (oculto hasta calcular) · historial · pie con el crédito · diálogo · aviso.
- **`sitio/js/iva.js`:** igual que la v1, salvo `calcular(valor)` → `{ valor, tarifa, iva, redondeado }` (ya no recibe modo ni huésped; se quitó `textoExacto`).
- **`sitio/js/tema.js`:** solo la hora (sin ajustes guardados).
- **`sitio/js/app.js`** (11 módulos): 1 utilidades · 2 almacén (`iva-dp-bg:historial`) · 3 hora de Colombia (`horaDe` con segundos, `fechaDe`) · 4 **Rueda** (`girar(mensaje, alSalir)`: `DoradoLoader.mostrar({motivo:'rueda'})` + `progreso()` 0 → 100 en `LLENADO`, pausa, `alSalir()` pinta el resultado y `ocultar({motivo:'rueda'})`; `girando` evita doble clic) · 5 campo del valor (igual que la v1; Enter = Calcular) · 6 `alCambiarValor` (habilita Calcular, esconde el resultado viejo) y `calcular` · 7 copiar · 8 historial (`{t, v, i}`; `entradaSana` recalcula el IVA desde el valor, así también sirven las líneas de la v1) · 9 tema por la hora · 10 confirmar y aviso · 11 arranque (la rueda gira completa al entrar).
- **`sitio/css/estilos.css`:** mismas variables y diseño; se quitaron las secciones 7 (opciones) y 10 (guía), el botón de tema y las notas del pie; nuevo `.boton--ancho`, `.historial__valor` y `.resultado--largo` (IVA de 12+ cifras en letra más chica).

#### Pruebas v2 (2026-11-26, Node + Edge/Playwright sobre `sitio/` en local)
Cuentas: 300.001 valores contra BigInt, 0 diferencias; 1.425.000 → 270.750; 1.252.601 → 237.995; máximo 999.999.999.999 → 190.000.000.000. Página: rueda al entrar 2.485 ms y al calcular 2.487 ms; resultado oculto mientras gira y al cambiar el valor; Enter; Copiar (portapapeles real); historial con día, fecha y hora exacta, se conserva al recargar, Borrar historial; tema claro de día y negro de noche; anchos 300–1920 px sin scroll de lado; botones ≥ 44 px; **axe-core 4.10 (WCAG 2.2 AA): 0 problemas en claro y noche**; 0 errores de consola.

### 🧭 MAPA DEL CÓDIGO (v1 — historia)

#### `sitio/index.html`
Una sola página; en el `<head>`: privacidad (robots/referrer), íconos, `preload` de Karla, `cargador-dorado.min.css`, `estilos.css` y `tema.js` (síncrono). Primer elemento del `<body>`: el cargador con `data-fondo="vidrio" data-auto="inicio" data-minimo="1500" data-etiqueta="Calculadora de IVA"` (**sin** `data-inicio="siempre"`: sale la primera vez de la sesión). Al final, con `defer`: `iva.js` y `app.js`.

#### `sitio/css/estilos.css` (15 secciones, índice al inicio)
1 variables y temas (claro marfil / noche negro) · 2 base · 3 encabezado · 4 secciones y tarjetas · 5 campo del valor · 6 botones · 7 opciones (los 2 botones del caso y del huésped) · 8 resultado · 9 historial · 10 guía · 11 pie y crédito JX (formato exacto) · 12 diálogo y aviso · 13 pantalla de carga en negro · 14 pantallas (520, 1000, 1440; ≤ 380: botones del resultado uno debajo del otro) · 15 accesibilidad (hover, movimiento reducido, `forced-colors`).

#### `sitio/js/tema.js`
Lee `iva-dp-bg:ajustes.tema` y pone `data-tema` + `theme-color` antes de pintar (sin destello blanco de noche).

#### `sitio/js/iva.js` → `window.LogicaIVA` (también `module.exports` para probar en Node)
1 tarifa y límites (zona editable; `TARIFA_BP = 1900`) · 2 formato (`conPuntos`, `tarifaTexto` con espacio que no se parte) · 3 `leer(texto)` → `{ digitos, pesos, centavos, recortado }` (punto = miles; coma o punto + 1–2 cifras al final = centavos que se quitan) · 4 `reformatear(crudo, cursor)` → `{ texto, cursor, digitos, recortado }` (los puntos mientras se escribe, sin mover el cursor; ceros a la izquierda fuera) · 5 `calcular(valor, modo, huesped)` → `{ valor, modo, huesped, tarifa, exento, iva, ivaCalculado, exacto: {pesos, centavos, resto}, redondeado, cobrar }` y `textoExacto(r)` («237.994,19»).

#### `sitio/js/app.js` (un IIFE, 11 módulos en orden)
1. **Utilidades:** `$`, `esc`, `puntos`.
2. **Almacén:** `leer`/`guardar` con prefijo `iva-dp-bg:` y respaldo en memoria; `almacenOk`.
3. **Hora de Colombia:** `horaDe` («8:42 p. m.»), `diaDe`, `diaTexto` («hoy», «ayer», «lun 16 nov»).
4. **Estado:** `ajustes {tema}`, `modo`, `huesped` (no se guardan), `actual`, `historial` (saneado con `entradaSana`).
5. **Campo del valor:** `aplicar` (usa `reformatear`), `beforeinput` (bloquea letras y comas, máx. 12 cifras, borrar sobre el punto), `input`, `paste` (usa `leer`), Enter (confirma en el historial), Escape y la ✕ (borran).
6. **Calcular y pintar:** `calcular`, `pintar` (los 4 casos + vacío), `programarLector` (lector de pantalla, 0,9 s después de dejar de escribir), `brillar`, `eventosOpciones`.
7. **Copiar:** `copiar` (Clipboard API y respaldo con `execCommand`), botones Copiar / Sin puntos y el «Copiar» de cada línea del historial.
8. **Historial:** `programarRegistro` (2,5 s), `relacionados`, `registrar(confirmado)`, `podar` (24 h, 30), `pintarHistorial`, borrar todo (con confirmación), guardar al salir de la página (`visibilitychange`).
9. **Tema:** `temaEfectivo`, `aplicarTema`, botón automático → claro → noche.
10. **Confirmar y aviso:** `confirmar()` con `<dialog>`, `aviso()` flotante.
11. **Arranque:** `iniciar()` → tarifa en los `.tarifa`, botones y campo en su estado inicial, eventos, y `DoradoLoader.seguir([document.fonts.ready])`.

**Claves de `localStorage`:** `iva-dp-bg:ajustes` (tema) e `iva-dp-bg:historial`. La pantalla de carga usa `sessionStorage` (`dorado-loader:*`).

#### Pantalla de carga y logo
Copiados tal cual del Listado de reservas DP (`cargador-dorado(.min).js/.css`, logo WebP, favicons, Karla + licencia OFL). API usada: `DoradoLoader.seguir([promesas], {mensaje})`, `estaVisible()`.

#### Pruebas hechas (2026-11-26, Node + Chromium/Playwright, servidor local sobre `sitio/`)
- **Cuentas (Node, 40 comprobaciones):** los ejemplos de JX (1.425.000 → 270.750; 1.252.600 → 237.994; 1.252.601 → 237.994,19 → 237.995), los 4 casos, 0 y 1 peso, el máximo (999.999.999.999), **210.001 valores comparados con una referencia exacta (BigInt): 0 diferencias**; leer 14 formatos pegados; 13 casos de puntos + cursor.
- **Página (51 comprobaciones, 0 fallos):** carga al abrir; arranque en Solo IVA + Colombiano; puntos al escribir; cursor al escribir en medio; Retroceso y Suprimir sobre el punto; letras y comas bloqueadas; ceros a la izquierda; 12 cifras; pegar 3 formatos; los 4 casos; flechas del teclado; Copiar / Sin puntos (portapapeles real); historial (copiar, automático a 2,5 s, misma línea al seguir escribiendo o cambiar de botón, Enter, recargar, copiar desde una línea, cancelar, borrar); ✕ y Escape; tema (noche = `rgb(0, 0, 0)` y `theme-color #000000`); almacenamiento bloqueado; celular 360 × 740 táctil (botones ≥ 44 px, teclado numérico, sin scroll de lado); 0 errores de consola.
- **Accesibilidad (axe-core 4.10, WCAG 2.2 AA + buenas prácticas):** 0 problemas en claro y noche (vacía, con valor, alojamiento + extranjero, $ 0, diálogo). **HTML (html-validate 8):** sin errores.
- **Anchos 300, 320, 360, 390, 414, 768, 1024, 1280 y 1920 px:** sin scroll de lado y el monto más grande ($ 1.189.999.999.999) cabe.
- Los scripts de prueba no se entregan (regla de archivos de JX).

#### Auditoría de 24 puntos (skill de JX) — herramienta interna privada
✅ 2 HTML real · ✅ 4 `<title>` real · ✅ 5 un solo HTML · ✅ 9–10 un `<h1>` · ✅ 14 favicon + apple-touch-icon + theme-color · ✅ 16 `lang="es"`, charset, viewport · ✅ 17 `alt` en el logo · ✅ 18 sin `.map`, `.env` ni carpetas de build · ✅ 19 cero errores y advertencias en consola · ✅ 20 sin frameworks, WebP, `fetchpriority` en el logo, `defer`, letra local · ✅ 23 sin panel (opción c): zonas editables documentadas · ✅ 24 código sin minificar (el cargador trae su versión legible), propiedad en el README.
➖ No aplican por la regla de privacidad de JX: 1 dominio propio, 3 `404.html`, 6 description, 7 Open Graph, 8 JSON-LD, 11 canonical, 12 `llms.txt`, 13 `robots.txt`, 15 sitemap, 21 páginas legales y cookies (no hay cookies, analítica ni datos que salgan del equipo), 22 Google Analytics.

### `{POR CONFIRMAR}` pendientes

1. ~~**Dirección final en Cloudflare**~~ ✅ **Resuelto el 2026-11-26:** `https://calculador-iva-dorado-bg.pages.dev/`.
2. **Qué revisa el hotel para dejar exento a un extranjero** (documentos y pasos). La página solo dice «si cumplen los requisitos de la DIAN» y «ante la duda, pregunta a tu jefe de turno».
3. **Si el sistema del hotel (o el datáfono) acepta los puntos** al pegar: por eso hay «Copiar» y «Sin puntos».
4. **Tarifa:** 19 % vigente a nov-2026. Seguir el proyecto de Ley de Rescate Económico (radicado en nov-2026): si cambia algo del IVA del alojamiento o de la exención de no residentes, cambiar `TARIFA` en `js/iva.js` y la guía en `index.html`.

### Fuentes
Tarifa general 19 % (Estatuto Tributario, art. 468): https://actualicese.com/estatutotributario/468-2/ · Exención a no residentes (ET art. 481 lit. d) reglamentada por el Decreto 297 de 2016: https://normograma.dian.gov.co/dian/compilacion/docs/decreto_0297_2016.htm · DIAN Oficio 4716 de 2024: https://normograma.dian.gov.co/dian/compilacion/docs/oficio_dian_4716_2024.htm · Proyecto de Ley de Rescate Económico (INCP, nov-2026): https://incp.org.co/publicaciones/infoincp-publicaciones/impuestos/2026/11/gobierno-nacional-radico-en-el-congreso-proyecto-de-ley-de-rescate-economico/ · Turismo y la Ley de Rescate (Valora Analitik): https://www.valoraanalitik.com/?p=621464 · Cloudflare Pages · Direct Upload: https://developers.cloudflare.com/pages/get-started/direct-upload/ · Google · noindex: https://developers.google.com/search/docs/crawling-indexing/block-indexing

### Historial
- **2026-11-26 · v1.** Preguntas a JX y respuestas (2 casos con 2 botones, colombiano/extranjero, centavos al siguiente peso, copiar, historial, guía, modo noche negro, web aparte, carga la primera vez). Construida y probada completa.
- **2026-11-26 · Cambio de dirección.** Se revisó la versión publicada y era idéntica a `sitio/`: las cuentas dieron exactas y no hubo errores. Como Cloudflare no deja renombrar un `*.pages.dev`, JX creó el proyecto nuevo `calculador-iva-dorado-bg`. Se comprobó que los 12 archivos publicados son idénticos a `sitio/` y que `README.md` y `CLAUDE.md` no quedaron expuestos. El historial y el tema de cada equipo se guardan por dirección, así que en la nueva arrancan vacíos.
- **2026-11-26 · Conexión con GitHub.** La carpeta local se enlazó con `https://github.com/jxenterprise/iva-dorado-bg` (rama `main`). El push falló con un 403 porque la cuenta de este equipo (Jampier-Developer) no tiene permiso de escritura: falta agregarla como colaboradora o iniciar sesión con la cuenta jxenterprise. El repo es **público**, y se le recomendó a JX volverlo privado.
- **2026-11-26 · v2 «solo el IVA».** Se simplificó a una sola pantalla: valor → Calcular → IVA + Copiar, con historial. La rueda de carga sale al entrar y al calcular (≈ 2,5 s). El modo noche es automático y sin botón. El historial muestra día, fecha y hora exacta. Se quitó todo lo demás (ver la sección «v2»). Probada completa (ver «Pruebas v2»).
