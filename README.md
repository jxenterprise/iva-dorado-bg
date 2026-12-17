# Calculadora De IVA Del 19% · Recepción · Hotel Dorado Plaza Bocagrande

**v1.4** · actualizada el **jueves 17 dic 2026, 3:07 p. m.** (hora de Colombia)

Página para recepción: escribes el valor de la reserva, tocas **Calcular** y te dice **exacto** cuánto es el **IVA (19 %)**, sin calculadora y sin equivocarte. Los puntos de miles se ponen solos mientras escribes (`1.252.600`).

- Ejemplo: 1.425.000 × 19 % = **270.750**.
- Dirección: **https://calculador-iva-dorado-bg.pages.dev/**
- Funciona en el computador de recepción y en el celular. Las cuentas se hacen en tu equipo.
- **Desde la v1.2 el historial es compartido** entre todos los equipos de recepción (con PIN), y cada línea dice **quién calculó**.

---

## Índice

1. [Cómo se usa](#1-cómo-se-usa)
2. [La pantalla de carga](#2-la-pantalla-de-carga)
3. [Centavos: siempre el siguiente peso](#3-centavos-siempre-el-siguiente-peso)
4. [Copiar e historial por días](#4-copiar-e-historial-por-días)
5. [A quién se le cobra el IVA](#5-a-quién-se-le-cobra-el-iva)
6. [Diseño: siempre claro](#6-diseño-siempre-claro)
7. [Qué hay en esta carpeta](#7-qué-hay-en-esta-carpeta)
8. [Verla antes de publicar](#8-verla-antes-de-publicar)
9. [Publicarla (GitHub y Cloudflare Pages)](#9-publicarla-github-y-cloudflare-pages)
10. [Si cambia la tarifa del IVA](#10-si-cambia-la-tarifa-del-iva)
11. [Privacidad](#11-privacidad)
12. [Solución de problemas](#12-solución-de-problemas)
13. [Datos pendientes `{POR CONFIRMAR}`](#13-datos-pendientes-por-confirmar)
14. [Fuentes, licencias y propiedad](#14-fuentes-licencias-y-propiedad)
15. [Versiones](#15-versiones)

---

## 1. Cómo se usa

1. Escribe el **valor de la reserva** (sin IVA). Solo números: los puntos se ponen solos. En el celular sale el teclado de números.
2. Toca **Calcular** (o da **Enter**).
3. Sale el **IVA** en grande. **Copiar** lo copia con puntos (`270.750`), por ejemplo para WhatsApp.

> Si cambias el valor, el resultado anterior se esconde hasta que vuelvas a tocar **Calcular**: así nunca queda en pantalla el IVA de otro valor.
> Para borrar el valor: la **✕** del campo o la tecla **Esc**.

## 2. La pantalla de carga

La rueda dorada del logo («Trazo de oro») sale **cada vez que se abre la página** y **cada vez que se calcula**: se dibuja hasta el 100 %, destella y se va. Dura **unos 2,5 segundos** en total, para que el huésped no tenga que esperar.

## 3. Centavos: siempre el siguiente peso

Si el IVA no da exacto, se cobra el **siguiente peso**, para no cobrar nunca de menos:

- 1.252.601 × 19 % = 237.994,19 → se cobra **237.995**.

Las cuentas se hacen con **números enteros** (no con los decimales de una calculadora), así que el resultado es exacto aunque el valor sea muy grande (hasta 999.999.999.999). Se comprobó contra una referencia exacta en más de 300.000 valores, sin una sola diferencia.

## 4. Copiar, historial compartido (v1.2) e imprimir (v1.3)

- **Copiar** copia el IVA con puntos (`270.750`).
- **Entrar (v1.4):** al abrir, la página muestra **solo la pantalla «Entrar»** (logo, título y el PIN). La calculadora y el historial no se ven ni se pueden usar hasta entrar.
  - Si el PIN está **mal**, sale una ventana con una **X roja que da una vuelta**: «PIN incorrecto · Te quedan N intentos» y el botón **Intentar otra vez**.
  - Si el PIN está **bien**, pasa a **«¿Quién está calculando?»** (botones con los nombres). **Sin escoger un nombre no se entra.**
  - Arriba del valor sale «**Calcula:** Nombre · **Salir**». Ya **no** se puede cambiar de nombre desde ahí: para cambiar de persona se toca **Salir** y se entra otra vez.
  - **La sesión se cierra sola a los 5 minutos sin uso** (sin tocar, escribir ni hacer clic). Entonces hay que poner **otra vez el PIN y el nombre**. Así nadie queda calculando con el nombre de otro. Lo que estaba «sin subir» no se pierde: se sube al entrar otra vez.
  - Si alguien se equivoca de PIN **5 veces**, ese internet queda **bloqueado 15 minutos** (también para los demás equipos del hotel, porque salen por la misma conexión). Mientras tanto la calculadora sigue funcionando y lo que se calcule se sube después.
  - Si se cambia el PIN, cada equipo lo vuelve a pedir solo (y después el nombre).
- **Historial compartido:** cada vez que tocas **Calcular** el cálculo se guarda en la base de datos del hotel (D1 de Cloudflare) y lo ven **todos los equipos** que entraron con el PIN. Los otros equipos lo ven en menos de 30 segundos.
  - Se ordena **por días**, cada día en su **desplegable**: el de **hoy** abierto, los anteriores cerrados. La cabecera dice el día, **cuántos cálculos** y el **IVA total**.
  - Cada cálculo muestra el **IVA**, el **valor de la reserva**, la **hora exacta** con segundos y **quién calculó**. Lo que cada equipo tenía guardado antes de la v1.2 se subió una vez como «**sin nombre**».
  - Si el mismo equipo calcula otra vez el mismo valor seguido, solo se actualiza la hora de esa línea.
  - Se guardan los **últimos 30 días** (hoy y los 29 anteriores). **Nadie lo borra desde la web**: así queda constancia si hay un reclamo. Lo más viejo se borra solo.
- **Herramientas del historial (v1.3):**
  - **Buscar:** escribe un valor o un IVA (con o sin puntos) y solo quedan las líneas que lo contienen; los días se abren solos y la cabecera dice «N de M cálculos». La ✕ o Escape lo borran.
  - **Filtrar por persona:** botones con los nombres que tienen cálculos («Todos» para quitar el filtro).
  - **Copiar desde una línea:** cada cálculo tiene su botón para copiar ese IVA.
  - **Excel:** cada día tiene «Excel» (descarga ese día) y abajo está «Descargar los 30 días (Excel)». Es un archivo `.csv` que abre Excel: fecha, hora, turno, recepcionista, valor, IVA y estado. Respeta el filtro y la búsqueda.
- **Imprimir un día (v1.3):** dentro de cada día está **«Imprimir este día»**. La hoja lleva el **logo del hotel**, la fecha, los totales (cálculos, valor de las reservas, IVA), los cálculos **separados por turno** con subtotal, el **total por recepcionista**, las líneas de **firma** («Entregado por» y «Recibido / revisado por») y **cuándo y quién la imprimió**. Para guardarla en PDF, escoge «Guardar como PDF» en la ventana de imprimir.
  - **Turnos:** Mañana 6:00 a. m.–2:00 p. m. · Tarde 2:00–10:00 p. m. · Noche 10:00 p. m.–6:00 a. m. Como el turno de noche cruza la medianoche, la hoja de un día muestra **la madrugada** (12:00–6:00 a. m., que empezó el día anterior) al principio y **la noche** (10:00 p. m.–12:00 a. m., que sigue al día siguiente) al final, cada una con su nota.
- **Sin internet:** la calculadora funciona igual. El cálculo queda marcado «**sin subir**» (en rojo) y **se sube solo** cuando vuelve la conexión. (La página sí necesita internet para **abrirse**.)

## 5. A quién se le cobra el IVA

(Ya no aparece en la página, que solo calcula el 19 %; queda aquí como referencia.)

- **Colombianos y extranjeros residentes** en Colombia: se cobra el IVA del 19 %.
- **Extranjeros no residentes** (turistas): están **exentos** si cumplen los requisitos de la DIAN (Estatuto Tributario, art. 481 lit. d, y Decreto 297 de 2016). Si no los cumplen, se cobra como a un colombiano.
- Ante la duda, **pregunta a tu jefe de turno antes de cobrar**. Esta página ayuda con la cuenta; no reemplaza el procedimiento del hotel.

## 6. Diseño: siempre claro

- La página es **siempre clara** (marfil y dorado, el mismo diseño de las otras webs de recepción), de día y de noche. **No tiene modo noche.**
- Debajo del título sale la **versión** en una píldora dorada, solo el número (hoy: **v1.4**). La fecha y la hora de cada versión quedan en la tabla «Versiones» de abajo.
- En el pie: **Diseño y desarrollo: JX Enterprise** con un maletín. «JX Enterprise» y el maletín abren https://jx-enterprise.pages.dev/ en una pestaña nueva.
  - Cada 5 segundos un **brillo** cruza el texto (una vez hacia la izquierda y otra hacia la derecha), y el **maletín se mece** justo cuando el brillo le pasa por encima. Las letras no se mueven.
  - Al pasar el mouse o llegar con el teclado va más rápido. Se pausa si el pie no está en pantalla, y no se anima si el equipo tiene activado «reducir movimiento».

## 7. Qué hay en esta carpeta

```
Calculadora_IVA_Recepcion_Dorado_Plaza_Bocagrande/
├── README.md        ← esta guía
├── CLAUDE.md        ← contexto técnico para futuros chats con Claude (no se publica)
├── functions/api/   ← EL SERVIDOR (v1.2): Cloudflare lo corre, pero NO se publica como archivo
│   ├── _comun.js                   ← PIN, freno de intentos, 30 días, tablas de la base
│   ├── entrar.js                   ← revisa el PIN y da la lista de nombres
│   └── historial.js                ← sube y baja el historial compartido
└── sitio/           ← LA PÁGINA (lo que ve el navegador)
    ├── index.html                  ← la página (título, versión, calculadora, historial, pie)
    ├── css/
    │   ├── estilos.css             ← todo el diseño (solo claro)
    │   ├── cargador-dorado.min.css (+ .css legible)  ← pantalla de carga
    │   └── fuentes/                ← letra Karla y su licencia (OFL)
    ├── js/
    │   ├── iva.js                  ← LAS CUENTAS: tarifa (19 %), redondeo, puntos
    │   ├── app.js                  ← lo que se mueve en pantalla (rueda, resultado, historial)
    │   └── cargador-dorado.min.js (+ .js legible)    ← pantalla de carga «Trazo de oro»
    └── img/
        ├── logo-dorado-plaza-recepcion-bocagrande.webp
        └── favicon-dorado-plaza.svg · favicon-32.png · apple-touch-icon.png
```

`README.md`, `CLAUDE.md` y `functions/` van **fuera** de `sitio/` a propósito: así nunca quedan publicados como archivos en la web.

## 8. Verla antes de publicar

- **Rápido:** abre `sitio/index.html` con doble clic. La calculadora funciona, pero el **historial compartido no** (necesita el servidor de Cloudflare). Los cálculos quedan «sin subir».
- **Con el historial compartido** (Node instalado): desde la carpeta del proyecto,
  ```bash
  npx wrangler pages dev sitio --d1 DB=local --binding PIN=1234 --binding "NOMBRES=Prueba 1, Prueba 2"
  ```
  y abre `http://localhost:8788/`. Usa una base de prueba en tu equipo, no la real.
- **Igual a como quedará publicada** (en el computador, con Python instalado):
  ```bash
  cd sitio
  python -m http.server 8765
  ```
  y abre `http://localhost:8765/`.
- **Dentro de VS Code:** con lo anterior corriendo, **Ctrl+Shift+P** → **Simple Browser: Show** → `http://localhost:8765/`. Queda como una pestaña más del editor; recarga para ver cada cambio.

## 9. Publicarla (GitHub y Cloudflare Pages)

**El código vive en GitHub:** https://github.com/jxenterprise/iva-dorado-bg (rama `main`). Esta carpeta está enlazada a ese repo: cada cambio se guarda con un *commit* y se sube con *push*.

**La web vive en Cloudflare Pages:** proyecto **`calculador-iva-dorado-bg`** → **https://calculador-iva-dorado-bg.pages.dev/**

- **El proyecto de Cloudflare está conectado a GitHub:** cada *push* a `main` la publica solo, en uno o dos minutos. En la configuración de Cloudflare, el comando de compilación va vacío y la carpeta de salida es `sitio`.
- **Ramas que no son `main`** se publican como **vista previa** (otra dirección), conectadas a la base de **pruebas** (`calculador-iva-db-pruebas`), nunca a la real.
- **Plan B, a mano:** desde la v1.2 **ya no sirve arrastrar la carpeta `sitio`**: se perdería el servidor (`functions/`) y el historial compartido dejaría de funcionar. Si algún día se desconecta de GitHub, publica con `npx wrangler pages deploy sitio --project-name calculador-iva-dorado-bg` desde la carpeta del proyecto (así sube también `functions/`).
- **Lo que está en Cloudflare (Settings → Variables and Secrets y Bindings), en Production:**
  - `PIN` (secreto): el PIN de recepción. **Para cambiarlo:** edítalo ahí y vuelve a publicar (Deployments → los tres puntos del último → **Retry deployment**). Cada equipo pedirá el nuevo.
  - `NOMBRES` (texto): los nombres de recepción separados por coma (ej. `Ana, Luis, Marta`). Se cambia igual que el PIN.
  - `DB` (D1): la base **`calculador-iva-db`**. En **Preview**, `DB` es **`calculador-iva-db-pruebas`**.
- El historial **no se borra** al publicar una versión nueva.
- **En el celular:** menú del navegador → **Agregar a la pantalla de inicio**, para abrirla como una app.
- **Ojo:** Cloudflare no deja cambiarle el nombre a un proyecto. Para tener otra dirección toca crear un proyecto nuevo y borrar el viejo cuando ya nadie lo use.

## 10. Si cambia la tarifa del IVA

Hoy (noviembre de 2026) la tarifa es **19 %**. En el Congreso hay un proyecto de ley (Ley de Rescate Económico), y Hacienda estudia bajar la tarifa general a 18 % o 17 %. Si algún día cambia:

- En `sitio/js/iva.js` cambia `var TARIFA = 19;` por la nueva tarifa (admite decimales, ej. `16.5`). El título, el resultado y el historial se actualizan solos.
- En `sitio/index.html` cambia también el `<title>` («Calculadora De IVA Del 19%»).
- Sube la versión (v1.2…) y publica de nuevo (punto 9). Lo más fácil: pásale el cambio a Claude.

## 11. Privacidad

- **Las cuentas se hacen en tu equipo.** Desde la v1.2, al servidor de Cloudflare solo va, para el historial: el **valor de la reserva**, la **hora** y **quién calculó**. **No hay datos del huésped** (ni nombre, ni documento, ni habitación).
- **El historial está protegido con el PIN de recepción**: sin el PIN no se ve ni se guarda nada en la base. Después de 5 intentos fallidos se bloquea 15 minutos. Cada equipo guarda una copia para verla al instante y sin internet.
- **Sin analítica:** el 17 dic 2026 se apagó Cloudflare Web Analytics en este proyecto (se había activado en todas las webs del hotel el mismo día). No hay cookies.
- La página le dice a los buscadores que **no la indexen, no la guarden y no muestren nada de ella** (las respuestas del servidor también: `X-Robots-Tag: noindex`). Por eso **no hay `robots.txt`** (Google necesita leer la página para ver esa orden). No tiene descripción, vista previa para redes, `canonical`, `sitemap` ni nada de SEO.
- **El repo de GitHub es público** (cualquiera puede ver el código y estos documentos; **el PIN no está en el repo**, solo en Cloudflare). Se recomienda volverlo **privado**: en GitHub, **Settings** → **Change visibility** → **Private**. Cloudflare funciona igual con repos privados.

## 12. Solución de problemas

| Pasa esto | Haz esto |
|---|---|
| No me deja escribir una coma o un punto | Es a propósito: los puntos se ponen solos y el valor va en pesos, sin centavos. |
| Pegué un valor con centavos y los quitó | El valor va en pesos enteros; te avisa qué centavos quitó. |
| «Máximo 12 cifras» | El valor más grande es 999.999.999.999. |
| El botón **Calcular** no se deja tocar | El valor está vacío o es 0: escribe el valor de la reserva. |
| El IVA no da lo de mi calculadora por 1 peso | Tenía centavos y se cobra el siguiente peso (237.994,19 → 237.995). |
| «No se pudo copiar» | El navegador bloqueó el portapapeles: selecciona el número y cópialo a mano, o abre la página publicada (https). |
| No veo los cálculos de ayer | Están en el desplegable **«Ayer»**, cerrado: tócalo para abrirlo. Lo de hace más de 30 días ya se borró solo. |
| Un cálculo dice «sin subir» | No había internet. Se sube solo cuando vuelva; no cierres esa pestaña hasta que desaparezca el aviso. |
| «PIN incorrecto» o «Demasiados intentos» | Pide el PIN al jefe de turno. Tras 5 fallos hay que esperar 15 minutos (la calculadora sigue funcionando). |
| «El PIN cambió» | Cambiaron el PIN en Cloudflare: escribe el nuevo. |
| Mi nombre no sale en la lista | Hay que agregarlo en `NOMBRES` en Cloudflare (punto 9). Mientras tanto, escoge otro o pásale el pedido a JX. |
| Otro equipo no ve mi cálculo | Espera unos 30 s, o recarga. Revisa que tu línea no diga «sin subir». |
| No veo los cambios nuevos | Recarga la página (en el celular, ciérrala y ábrela otra vez). Debajo del título debe salir la versión nueva. |

## 13. Datos pendientes `{POR CONFIRMAR}`

- ~~**Permiso para subir a GitHub**~~ ✅ Listo: este computador ya usa la cuenta jxenterprise, que tiene permiso de escritura.
- ~~**Cómo publica Cloudflare**~~ ✅ Está conectado a GitHub (punto 9).
- ~~**Los nombres de recepción**~~ ✅ Cargados: Jampier Estrada, Yakeline Gil, Angie Dueñas, Cindy Meza, Daniel Bolaño, Jaime Valera.
- **Si el sistema del hotel acepta los puntos** al pegar (hoy **Copiar** los pone).
- **La tarifa**: 19 % vigente; estar pendiente del proyecto de ley (punto 10).
- ~~**Publicar la v1.4**~~ ✅ JX lo autorizó el jue 17 dic 2026, 3:10 p. m.: ya está en `main` y en la dirección real.
- ~~**Publicar la v1.2 + v1.3**~~ ✅ JX lo autorizó el jue 17 dic 2026, 2:50 p. m.: ya está en `main` y en la dirección real.
- ~~**La dirección final** en Cloudflare~~ ✅ Lista: https://calculador-iva-dorado-bg.pages.dev/

## 14. Fuentes, licencias y propiedad

- Tarifa general del 19 %: [Estatuto Tributario, art. 468](https://actualicese.com/estatutotributario/468-2/).
- Exención a extranjeros no residentes: [Decreto 297 de 2016 (DIAN)](https://normograma.dian.gov.co/dian/compilacion/docs/decreto_0297_2016.htm) y [DIAN · Oficio 4716 de 2024](https://normograma.dian.gov.co/dian/compilacion/docs/oficio_dian_4716_2024.htm).
- Proyecto de ley en el Congreso: [INCP · Ley de Rescate Económico (nov-2026)](https://incp.org.co/publicaciones/infoincp-publicaciones/impuestos/2026/11/gobierno-nacional-radico-en-el-congreso-proyecto-de-ley-de-rescate-economico/), [Vanguardia · Anato y la exención del turismo receptivo](https://www.vanguardia.com/colombia/2026/11/25/anato-pide-mantener-la-exencion-del-iva-al-turismo-receptivo/) y [La FM · las medidas que estudia Hacienda](https://www.lafm.com.co/economia/ley-de-rescate-economico-hacienda-evalua-sobretasa-de-renta-e-iva-a-alquileres-turisticos-417490).
- Base de datos: [Cloudflare D1 · precios y límites](https://developers.cloudflare.com/d1/platform/pricing/) (plan gratis: 5 millones de filas leídas y 100.000 escritas al día; este uso está muy por debajo) y [D1 · límites del plan gratis desde sep-2026](https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/). Se comparó con [Supabase · pausa de proyectos gratis](https://supabase.com/docs/guides/platform/free-project-pausing).
- Publicación: [Cloudflare Pages · Known issues (el nombre `*.pages.dev` no se cambia)](https://developers.cloudflare.com/pages/platform/known-issues/) y [Cloudflare Pages · Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/). Privacidad: [Google · Bloquear la indexación con noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

Letra **Karla** © 2019 The Karla Project Authors, licencia SIL Open Font License 1.1 (archivo en `sitio/css/fuentes/`).

**Propiedad:** el código de esta página es tuyo (JX). Se publica en **tu** cuenta de Cloudflare (dirección gratuita `*.pages.dev`, sin dominio). Todos los archivos van sin minificar y comentados (el cargador trae también su versión legible). La marca y el logo Dorado Plaza son del hotel.

## 15. Versiones

Cada actualización sube la versión (v1.0 → v1.1 → v1.2 …) y se anota aquí y en `CLAUDE.md` con la fecha y la hora; debajo del título de la página va solo el número (desde la v1.3).

| Versión | Fecha y hora (Colombia) | Qué cambió |
|---|---|---|
| **v1.4** | **jue 17 dic 2026, 3:07 p. m.** | **«Entrar» en pantalla sola** (ya no una ventana encima de la calculadora; sin PIN no se calcula). **PIN malo → ventana con X roja que gira.** Con el PIN bueno **siempre** se escoge el nombre. Se quitó «Cambiar»; ahora hay **«Salir»**. **La sesión se cierra sola a los 5 minutos sin uso** y pide PIN y nombre otra vez. |
| **v1.3** | **jue 17 dic 2026, 2:47 p. m.** | Versión en **píldora dorada**, solo el número. **Imprimir un día** con hoja de diseño propio: logo, totales, cálculos **por turno** (6–2, 2–10, 10–6), **total por recepcionista**, **firmas** y hora de impresión. **Excel** por día y de los 30 días. **Filtrar por persona**, **buscar un valor** y **copiar** desde cada línea. |
| **v1.2** | **jue 17 dic 2026, 2:31 p. m.** | **Historial compartido** entre todos los equipos (base D1 de Cloudflare) con **PIN de recepción** (5 fallos = 15 min bloqueado) y **quién calculó** en cada línea. **30 días**, sin «Borrar historial». **Sin internet** queda «sin subir» y se sube solo. Lo que cada equipo tenía se subió una vez como «sin nombre». Se apagó la analítica de Cloudflare. |
| **v1.1** | **mié 2 dic 2026, 9:27 a. m.** | Crédito del pie con **enlace** a la web de JX Enterprise, **maletín** dorado y **brillo** que va y viene. No cambió nada más de la página. |
| **v1.0** | **jue 26 nov 2026, 10:22 a. m.** | Una sola pantalla: valor → **Calcular** → **IVA 19 %** + **Copiar**. Rueda de carga al entrar y al calcular (unos 2,5 s). Título «Calculadora De IVA Del 19%» con la versión debajo. **Siempre clara** (se eliminó el modo noche). Pie «JX Enterprise». **Historial por días** en desplegables (hoy abierto, los demás cerrados) con cantidad de cálculos, IVA total del día y hora exacta, guardado 7 días y con animación suave al abrir y cerrar. |
| (antes de v1.0) | 26 nov 2026, en la mañana | Versión inicial: Solo IVA / Alojamiento + IVA, Colombiano / Extranjero, guía de a quién se le cobra, modo noche negro, historial de 24 horas. |

---

**Diseño y desarrollo: JX Enterprise**
