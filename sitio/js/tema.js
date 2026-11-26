/* =====================================================================
 *  CALCULADORA DE IVA · RECEPCIÓN · HOTEL DORADO PLAZA BOCAGRANDE
 *  tema.js — pone el tema (claro o noche) ANTES de pintar la página.
 *
 *  Por qué existe aparte: se carga en el <head> sin «defer» para que la
 *  página nunca «parpadee» en blanco de madrugada cuando toca el modo
 *  noche (que en esta web es NEGRO de verdad, pedido de JX). Es diminuto
 *  a propósito; el botón y el cambio por la hora viven en js/app.js.
 *
 *  Reglas (las mismas de app.js → temaEfectivo(); si cambian, cambiar las dos):
 *   · ajuste guardado «oscuro» o «claro» → ese tema
 *   · «auto» (por defecto) → noche de 6:00 p. m. a 6:00 a. m. (hora Colombia)
 *  Depende de: la clave 'iva-dp-bg:ajustes' de localStorage
 *  y de html[data-tema] en css/estilos.css.
 * ===================================================================== */
(function () {
  'use strict';
  var preferencia = 'auto';
  try {
    var guardado = JSON.parse(localStorage.getItem('iva-dp-bg:ajustes') || '{}');
    if (guardado && (guardado.tema === 'claro' || guardado.tema === 'oscuro' || guardado.tema === 'auto')) { preferencia = guardado.tema; }
  } catch (e) { /* sin almacenamiento: se usa «auto» */ }
  var tema = preferencia;
  if (preferencia === 'auto') {
    // Colombia es UTC−5 todo el año (no cambia de horario)
    var hora = new Date(Date.now() - 5 * 3600 * 1000).getUTCHours();
    tema = (hora >= 18 || hora < 6) ? 'oscuro' : 'claro';
  }
  document.documentElement.setAttribute('data-tema', tema);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) { meta.setAttribute('content', tema === 'oscuro' ? '#000000' : '#FBF8F1'); }
})();
