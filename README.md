# Calculadora de IVA · Recepción · Hotel Dorado Plaza Bocagrande

Página para recepción: escribes el valor de la reserva y te dice **exacto** cuánto cobrar de **IVA (19 %)**, sin calculadora y sin equivocarte. Los puntos de miles se ponen solos mientras escribes (`1.252.600`).

- **Solo IVA:** la reserva ya está pagada → se cobra solo el IVA. Ej.: 1.425.000 × 19 % = **270.750**.
- **Alojamiento + IVA:** paga el alojamiento aquí (tipo Booking) → colombiano: **1.695.750**; extranjero: solo **1.425.000**.
- Funciona en el computador de recepción y en el celular. Las cuentas se hacen en tu equipo: **no se envía nada a internet**.

---

## Índice

1. [Cómo se usa](#1-cómo-se-usa)
2. [Los 4 casos (con el mismo valor)](#2-los-4-casos-con-el-mismo-valor)
3. [Centavos: siempre el siguiente peso](#3-centavos-siempre-el-siguiente-peso)
4. [Copiar e historial del turno](#4-copiar-e-historial-del-turno)
5. [A quién se le cobra el IVA](#5-a-quién-se-le-cobra-el-iva)
6. [Modo noche](#6-modo-noche)
7. [Qué hay en esta carpeta](#7-qué-hay-en-esta-carpeta)
8. [Verla antes de publicar](#8-verla-antes-de-publicar)
9. [Publicarla en Cloudflare Pages (paso a paso)](#9-publicarla-en-cloudflare-pages-paso-a-paso)
10. [Si cambia la tarifa del IVA](#10-si-cambia-la-tarifa-del-iva)
11. [Privacidad](#11-privacidad)
12. [Solución de problemas](#12-solución-de-problemas)
13. [Datos pendientes `{POR CONFIRMAR}`](#13-datos-pendientes-por-confirmar)
14. [Fuentes, licencias y propiedad](#14-fuentes-licencias-y-propiedad)

---

## 1. Cómo se usa

1. Escoge **qué vas a cobrar**: **Solo IVA** (viene escogido) o **Alojamiento + IVA**.
2. Escoge el **huésped**: **Colombiano** (viene escogido; también extranjero residente) o **Extranjero** (no residente).
3. Escribe el **valor** sin IVA. Solo números: los puntos se ponen solos. En el celular sale el teclado de números.
4. El resultado sale **al instante** en grande, con la cuenta debajo para que la puedas revisar.
5. **Copiar** (con puntos) o **Sin puntos**, si lo vas a pegar en otro lado.

> Cada vez que abres la página arranca limpia en **Solo IVA + Colombiano**, para que nadie herede lo que dejó el turno anterior.
> Para borrar el valor: la **✕** del campo o la tecla **Esc**.

## 2. Los 4 casos (con el mismo valor)

Con un valor de **1.425.000**:

| Qué cobras | Colombiano | Extranjero no residente |
|---|---|---|
| **Solo IVA** (reserva ya pagada) | IVA **270.750** | **$ 0**: no se le cobra IVA |
| **Alojamiento + IVA** (paga aquí, tipo Booking) | **1.695.750** (1.425.000 + 270.750) | **1.425.000** (solo el alojamiento) |

## 3. Centavos: siempre el siguiente peso

Si el IVA no da exacto, se cobra el **siguiente peso**, para no cobrar nunca de menos:

- 1.252.601 × 19 % = 237.994,19 → se cobra **237.995**.
- Debajo del resultado sale «IVA exacto: 237.994,19 → se cobra 237.995», para que nadie dude.

Las cuentas se hacen con **números enteros** (no con los decimales de una calculadora), así que el resultado es exacto aunque el valor sea muy grande (hasta 999.999.999.999). Se comprobó contra una referencia exacta en más de 210.000 valores, sin una sola diferencia.

## 4. Copiar e historial del turno

- **Copiar** copia lo que hay que cobrar con puntos (`270.750`), por ejemplo para WhatsApp. **Sin puntos** copia `270750`, para sistemas que no aceptan puntos.
- **Historial del turno:** los cálculos de las últimas 24 horas (máximo 30), **solo en ese equipo**, con la hora, el caso, el huésped y el valor. Cada línea tiene su **Copiar**.
  - Se guardan solos cuando dejas de escribir (2,5 segundos). Si sigues escribiendo o cambias de botón con el mismo valor, se actualiza esa misma línea, así no se llena de pedacitos.
  - Copiar o dar **Enter** lo guarda de una vez.
- **Borrar historial** lo deja vacío (pide confirmación). Si el equipo es compartido, bórralo cuando ya no lo necesites.

## 5. A quién se le cobra el IVA

- **Colombianos y extranjeros residentes** en Colombia: se cobra el IVA del 19 %.
- **Extranjeros no residentes** (turistas): están **exentos** si cumplen los requisitos de la DIAN (Estatuto Tributario, art. 481 lit. d, y Decreto 297 de 2016). Si no los cumplen, se cobra como a un colombiano.
- Ante la duda, **pregunta a tu jefe de turno antes de cobrar**. Esta página ayuda con la cuenta; no reemplaza el procedimiento del hotel.

## 6. Modo noche

- Botón **Tema**: automático (noche de 6 p. m. a 6 a. m.), claro o noche.
- El modo noche es **negro de verdad** (fondo negro puro con dorado), también en la pantalla de carga.

## 7. Qué hay en esta carpeta

```
Calculadora_IVA_Recepcion_Dorado_Plaza_Bocagrande/
├── README.md        ← esta guía
├── CLAUDE.md        ← contexto técnico para futuros chats con Claude (no se publica)
└── sitio/           ← LO ÚNICO QUE SE SUBE A CLOUDFLARE PAGES
    ├── index.html                  ← la página
    ├── css/
    │   ├── estilos.css             ← todo el diseño (claro y noche negro)
    │   ├── cargador-dorado.min.css (+ .css legible)  ← pantalla de carga
    │   └── fuentes/                ← letra Karla y su licencia (OFL)
    ├── js/
    │   ├── iva.js                  ← LAS CUENTAS: tarifa (19 %), redondeo, puntos
    │   ├── app.js                  ← lo que se mueve en pantalla
    │   ├── tema.js                 ← pone el modo noche antes de pintar
    │   └── cargador-dorado.min.js (+ .js legible)    ← pantalla de carga «Trazo de oro»
    └── img/
        ├── logo-dorado-plaza-recepcion-bocagrande.webp
        └── favicon-dorado-plaza.svg · favicon-32.png · apple-touch-icon.png
```

`README.md` y `CLAUDE.md` van **fuera** de `sitio/` a propósito: así nunca quedan publicados.

## 8. Verla antes de publicar

- **Rápido:** abre `sitio/index.html` con doble clic. Funciona todo, también sin internet.
- **Igual a como quedará publicada** (en el computador, con Python instalado):
  ```bash
  cd sitio
  python -m http.server 8000
  ```
  y abre `http://localhost:8000`.

## 9. Publicarla en Cloudflare Pages (paso a paso)

1. Entra a [dash.cloudflare.com](https://dash.cloudflare.com) (la cuenta gratis sirve).
2. Ve a **Workers & Pages** → **Create application** → **Get started** → **Drag and drop your files**.
3. El proyecto ya existe: se llama **`calculador-iva-dorado-bg`** y la dirección es **https://calculador-iva-dorado-bg.pages.dev/**. Para publicar cambios, mira la nota que está debajo de esta lista. **Ojo:** Cloudflare no deja cambiarle el nombre a un proyecto. Para tener otra dirección toca crear un proyecto nuevo y borrar el viejo cuando ya nadie lo use.
4. Arrastra **la carpeta `sitio`** (solo esa; no la carpeta completa ni el ZIP) → **Deploy site** → cuando termine de subir, **Save and Deploy**.
5. Abre la dirección y mándales el enlace a tus compañeros de recepción.
6. **En el celular:** menú del navegador → **Agregar a la pantalla de inicio**, para abrirla como una app.

**Para publicar cambios después:** el proyecto → **Create a new deployment** → arrastra otra vez la carpeta `sitio` → **Save and Deploy**. El historial de cada equipo **no se borra** al publicar una versión nueva.

> Límites del arrastrar y soltar: 1.000 archivos y 25 MiB por archivo. Esta página tiene 15 archivos y pesa ~360 KB en total.

## 10. Si cambia la tarifa del IVA

Hoy (noviembre de 2026) la tarifa es **19 %**. En el Congreso hay un proyecto de ley (Ley de Rescate Económico) que toca el IVA del turismo. Si algún día cambia:

- En `sitio/js/iva.js` cambia `var TARIFA = 19;` por la nueva tarifa (admite decimales, ej. `16.5`).
- Toda la página se actualiza sola. Revisa también la guía de `index.html` (sección «A quién se le cobra»).
- Publica de nuevo (paso 9). Lo más fácil: pásale el cambio a Claude.

## 11. Privacidad

- **Nada sale de tu equipo:** no hay servidor, base de datos ni cuentas. El historial queda solo en ese navegador.
- La página le dice a los buscadores que **no la indexen, no la guarden y no muestren nada de ella**. Por eso **no hay `robots.txt`** (Google necesita leer la página para ver esa orden). No tiene descripción, vista previa para redes, `canonical`, `sitemap` ni nada de SEO.
- Cualquier persona **con el enlace** puede abrirla, pero **no ve tu historial**: cada equipo guarda solo lo suyo.

## 12. Solución de problemas

| Pasa esto | Haz esto |
|---|---|
| No me deja escribir una coma o un punto | Es a propósito: los puntos se ponen solos y el valor va en pesos, sin centavos. |
| Pegué un valor con centavos y los quitó | El valor va en pesos enteros; te avisa qué centavos quitó. |
| «Máximo 12 cifras» | El valor más grande es 999.999.999.999. |
| Me sale $ 0 | Escogiste **Extranjero** con **Solo IVA**: a un extranjero no residente no se le cobra IVA. |
| El IVA no da lo de mi calculadora por 1 peso | Tenía centavos y se cobra el siguiente peso (lo dice debajo: «IVA exacto…»). |
| «No se pudo copiar» | El navegador bloqueó el portapapeles: selecciona el número y cópialo a mano, o abre la página publicada (https). |
| «Este navegador no deja guardar» | Estás en modo incógnito o con el almacenamiento bloqueado: la calculadora funciona, pero el historial se pierde al cerrar. |
| El tema cambió solo | En automático, el modo noche va de 6 p. m. a 6 a. m. Cámbialo con el botón **Tema**. |

## 13. Datos pendientes `{POR CONFIRMAR}`

- ~~**La dirección final** en Cloudflare~~ ✅ Lista: https://calculador-iva-dorado-bg.pages.dev/
- **Qué revisa el hotel** para dejar exento a un extranjero (documentos y pasos). La página solo dice «si cumplen los requisitos de la DIAN».
- **Si el sistema del hotel acepta los puntos** al pegar (por eso están **Copiar** y **Sin puntos**).
- **La tarifa**: 19 % vigente; estar pendiente del proyecto de ley (punto 10).

## 14. Fuentes, licencias y propiedad

- Tarifa general del 19 %: [Estatuto Tributario, art. 468](https://actualicese.com/estatutotributario/468-2/).
- Exención a extranjeros no residentes: [Decreto 297 de 2016 (DIAN)](https://normograma.dian.gov.co/dian/compilacion/docs/decreto_0297_2016.htm) y [DIAN · Oficio 4716 de 2024](https://normograma.dian.gov.co/dian/compilacion/docs/oficio_dian_4716_2024.htm).
- Proyecto de ley en el Congreso: [INCP · Ley de Rescate Económico (nov-2026)](https://incp.org.co/publicaciones/infoincp-publicaciones/impuestos/2026/11/gobierno-nacional-radico-en-el-congreso-proyecto-de-ley-de-rescate-economico/) y [Valora Analitik · el turismo y la Ley de Rescate](https://www.valoraanalitik.com/?p=621464).
- Publicación: [Cloudflare Pages · Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/). Privacidad: [Google · Bloquear la indexación con noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

Letra **Karla** © 2019 The Karla Project Authors, licencia SIL Open Font License 1.1 (archivo en `sitio/css/fuentes/`).

**Propiedad:** el código de esta página es tuyo (JX). Se publica en **tu** cuenta de Cloudflare (dirección gratuita `*.pages.dev`, sin dominio). Todos los archivos van sin minificar y comentados (el cargador trae también su versión legible). La marca y el logo Dorado Plaza son del hotel.

---

**Diseño y desarrollo: JX Company**
