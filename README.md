# Calculadora De IVA Del 19% · Recepción · Hotel Dorado Plaza Bocagrande

**v1.1** · actualizada el **miércoles 2 dic 2026, 9:27 a. m.** (hora de Colombia)

Página para recepción: escribes el valor de la reserva, tocas **Calcular** y te dice **exacto** cuánto es el **IVA (19 %)**, sin calculadora y sin equivocarte. Los puntos de miles se ponen solos mientras escribes (`1.252.600`).

- Ejemplo: 1.425.000 × 19 % = **270.750**.
- Dirección: **https://calculador-iva-dorado-bg.pages.dev/**
- Funciona en el computador de recepción y en el celular. Las cuentas se hacen en tu equipo: **no se envía nada a internet**.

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

## 4. Copiar e historial por días

- **Copiar** copia el IVA con puntos (`270.750`).
- **Historial:** cada vez que tocas **Calcular** se guarda el cálculo. Se ordena **por días**, cada día en su propio **desplegable**:
  - El de **hoy** sale **abierto**; los días anteriores salen **cerrados** (tócalos para abrirlos). Se abren y se cierran con una animación suave.
  - La cabecera de cada día dice cuál es («**Hoy** · Jueves 26 nov 2026», «**Ayer** · …» o solo la fecha), **cuántos cálculos** se hicieron y el **IVA total** del día.
  - Cada cálculo muestra el **IVA**, el **valor de la reserva** y la **hora exacta** con segundos (ej. «9:30:04 p. m.», hora de Colombia).
  - Si calculas otra vez el mismo valor seguido, solo se actualiza la hora de esa línea.
- A medianoche, «Hoy» pasa solo a «Ayer» y el día nuevo empieza vacío.
- Se guardan los **últimos 7 días** (hoy y los 6 anteriores), **solo en ese equipo**. Lo más viejo se borra solo, así no se acumula.
- **Borrar historial** lo deja vacío (pide confirmación). Si el equipo es compartido, bórralo cuando ya no lo necesites.

## 5. A quién se le cobra el IVA

(Ya no aparece en la página, que solo calcula el 19 %; queda aquí como referencia.)

- **Colombianos y extranjeros residentes** en Colombia: se cobra el IVA del 19 %.
- **Extranjeros no residentes** (turistas): están **exentos** si cumplen los requisitos de la DIAN (Estatuto Tributario, art. 481 lit. d, y Decreto 297 de 2016). Si no los cumplen, se cobra como a un colombiano.
- Ante la duda, **pregunta a tu jefe de turno antes de cobrar**. Esta página ayuda con la cuenta; no reemplaza el procedimiento del hotel.

## 6. Diseño: siempre claro

- La página es **siempre clara** (marfil y dorado, el mismo diseño de las otras webs de recepción), de día y de noche. **No tiene modo noche.**
- Debajo del título sale la **versión** y la fecha y hora de la última actualización (hoy: v1.1).
- En el pie: **Diseño y desarrollo: JX Enterprise** con un maletín. «JX Enterprise» y el maletín abren https://jx-enterprise.pages.dev/ en una pestaña nueva.
  - Cada 5 segundos un **brillo** cruza el texto (una vez hacia la izquierda y otra hacia la derecha), y el **maletín se mece** justo cuando el brillo le pasa por encima. Las letras no se mueven.
  - Al pasar el mouse o llegar con el teclado va más rápido. Se pausa si el pie no está en pantalla, y no se anima si el equipo tiene activado «reducir movimiento».

## 7. Qué hay en esta carpeta

```
Calculadora_IVA_Recepcion_Dorado_Plaza_Bocagrande/
├── README.md        ← esta guía
├── CLAUDE.md        ← contexto técnico para futuros chats con Claude (no se publica)
└── sitio/           ← LO ÚNICO QUE SE PUBLICA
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

`README.md` y `CLAUDE.md` van **fuera** de `sitio/` a propósito: así nunca quedan publicados en la web.

## 8. Verla antes de publicar

- **Rápido:** abre `sitio/index.html` con doble clic. Funciona todo, también sin internet.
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
- **Plan B, a mano (solo si algún día se desconecta de GitHub):** [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → `calculador-iva-dorado-bg` → **Create new deployment** → arrastra **solo la carpeta `sitio`** → **Save and Deploy**.
- El historial de cada equipo **no se borra** al publicar una versión nueva.
- **En el celular:** menú del navegador → **Agregar a la pantalla de inicio**, para abrirla como una app.
- **Ojo:** Cloudflare no deja cambiarle el nombre a un proyecto. Para tener otra dirección toca crear un proyecto nuevo y borrar el viejo cuando ya nadie lo use.

> Límites del arrastrar y soltar: 1.000 archivos y 25 MiB por archivo. Esta página tiene 14 archivos y pesa unos 390 KB en total.

## 10. Si cambia la tarifa del IVA

Hoy (noviembre de 2026) la tarifa es **19 %**. En el Congreso hay un proyecto de ley (Ley de Rescate Económico), y Hacienda estudia bajar la tarifa general a 18 % o 17 %. Si algún día cambia:

- En `sitio/js/iva.js` cambia `var TARIFA = 19;` por la nueva tarifa (admite decimales, ej. `16.5`). El título, el resultado y el historial se actualizan solos.
- En `sitio/index.html` cambia también el `<title>` («Calculadora De IVA Del 19%»).
- Sube la versión (v1.1…) y publica de nuevo (punto 9). Lo más fácil: pásale el cambio a Claude.

## 11. Privacidad

- **Nada sale de tu equipo:** no hay servidor, base de datos ni cuentas. El historial queda solo en ese navegador.
- La página le dice a los buscadores que **no la indexen, no la guarden y no muestren nada de ella**. Por eso **no hay `robots.txt`** (Google necesita leer la página para ver esa orden). No tiene descripción, vista previa para redes, `canonical`, `sitemap` ni nada de SEO.
- Cualquier persona **con el enlace** puede abrirla, pero **no ve tu historial**: cada equipo guarda solo lo suyo.
- **El repo de GitHub es público** (cualquiera puede ver el código y estos documentos). Se recomienda volverlo **privado**: en GitHub, **Settings** → **Change visibility** → **Private**. Cloudflare funciona igual con repos privados.

## 12. Solución de problemas

| Pasa esto | Haz esto |
|---|---|
| No me deja escribir una coma o un punto | Es a propósito: los puntos se ponen solos y el valor va en pesos, sin centavos. |
| Pegué un valor con centavos y los quitó | El valor va en pesos enteros; te avisa qué centavos quitó. |
| «Máximo 12 cifras» | El valor más grande es 999.999.999.999. |
| El botón **Calcular** no se deja tocar | El valor está vacío o es 0: escribe el valor de la reserva. |
| El IVA no da lo de mi calculadora por 1 peso | Tenía centavos y se cobra el siguiente peso (237.994,19 → 237.995). |
| «No se pudo copiar» | El navegador bloqueó el portapapeles: selecciona el número y cópialo a mano, o abre la página publicada (https). |
| No veo los cálculos de ayer | Están en el desplegable **«Ayer»**, cerrado: tócalo para abrirlo. Lo de hace más de 7 días ya se borró solo. |
| El historial está vacío en otro equipo o navegador | Cada equipo guarda solo lo suyo; en modo incógnito se pierde al cerrar. |
| No veo los cambios nuevos | Recarga la página (en el celular, ciérrala y ábrela otra vez). Debajo del título debe salir la versión nueva. |

## 13. Datos pendientes `{POR CONFIRMAR}`

- ~~**Permiso para subir a GitHub**~~ ✅ Listo: este computador ya usa la cuenta jxenterprise, que tiene permiso de escritura.
- ~~**Cómo publica Cloudflare**~~ ✅ Está conectado a GitHub (punto 9).
- **Si el sistema del hotel acepta los puntos** al pegar (hoy **Copiar** los pone).
- **La tarifa**: 19 % vigente; estar pendiente del proyecto de ley (punto 10).
- ~~**La dirección final** en Cloudflare~~ ✅ Lista: https://calculador-iva-dorado-bg.pages.dev/

## 14. Fuentes, licencias y propiedad

- Tarifa general del 19 %: [Estatuto Tributario, art. 468](https://actualicese.com/estatutotributario/468-2/).
- Exención a extranjeros no residentes: [Decreto 297 de 2016 (DIAN)](https://normograma.dian.gov.co/dian/compilacion/docs/decreto_0297_2016.htm) y [DIAN · Oficio 4716 de 2024](https://normograma.dian.gov.co/dian/compilacion/docs/oficio_dian_4716_2024.htm).
- Proyecto de ley en el Congreso: [INCP · Ley de Rescate Económico (nov-2026)](https://incp.org.co/publicaciones/infoincp-publicaciones/impuestos/2026/11/gobierno-nacional-radico-en-el-congreso-proyecto-de-ley-de-rescate-economico/), [Vanguardia · Anato y la exención del turismo receptivo](https://www.vanguardia.com/colombia/2026/11/25/anato-pide-mantener-la-exencion-del-iva-al-turismo-receptivo/) y [La FM · las medidas que estudia Hacienda](https://www.lafm.com.co/economia/ley-de-rescate-economico-hacienda-evalua-sobretasa-de-renta-e-iva-a-alquileres-turisticos-417490).
- Publicación: [Cloudflare Pages · Known issues (el nombre `*.pages.dev` no se cambia)](https://developers.cloudflare.com/pages/platform/known-issues/) y [Cloudflare Pages · Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/). Privacidad: [Google · Bloquear la indexación con noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

Letra **Karla** © 2019 The Karla Project Authors, licencia SIL Open Font License 1.1 (archivo en `sitio/css/fuentes/`).

**Propiedad:** el código de esta página es tuyo (JX). Se publica en **tu** cuenta de Cloudflare (dirección gratuita `*.pages.dev`, sin dominio). Todos los archivos van sin minificar y comentados (el cargador trae también su versión legible). La marca y el logo Dorado Plaza son del hotel.

## 15. Versiones

Cada actualización sube la versión (v1.0 → v1.1 → v1.2 …) y se anota aquí, debajo del título de la página y en `CLAUDE.md`, con la fecha y la hora.

| Versión | Fecha y hora (Colombia) | Qué cambió |
|---|---|---|
| **v1.1** | **mié 2 dic 2026, 9:27 a. m.** | Crédito del pie con **enlace** a la web de JX Enterprise, **maletín** dorado y **brillo** que va y viene. No cambió nada más de la página. |
| **v1.0** | **jue 26 nov 2026, 10:22 a. m.** | Una sola pantalla: valor → **Calcular** → **IVA 19 %** + **Copiar**. Rueda de carga al entrar y al calcular (unos 2,5 s). Título «Calculadora De IVA Del 19%» con la versión debajo. **Siempre clara** (se eliminó el modo noche). Pie «JX Enterprise». **Historial por días** en desplegables (hoy abierto, los demás cerrados) con cantidad de cálculos, IVA total del día y hora exacta, guardado 7 días y con animación suave al abrir y cerrar. |
| (antes de v1.0) | 26 nov 2026, en la mañana | Versión inicial: Solo IVA / Alojamiento + IVA, Colombiano / Extranjero, guía de a quién se le cobra, modo noche negro, historial de 24 horas. |

---

**Diseño y desarrollo: JX Enterprise**
