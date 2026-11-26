/* =====================================================================
 *  CALCULADORA DE IVA · RECEPCIÓN · HOTEL DORADO PLAZA BOCAGRANDE
 *  tema.js — pone el tema (claro o noche) ANTES de pintar la página.
 *
 *  Por qué existe aparte: se carga en el <head> sin «defer» para que la
 *  página nunca «parpadee» en blanco de madrugada cuando toca el modo
 *  noche (que en esta web es NEGRO de verdad, pedido de JX). Es diminuto
 *  a propósito; el cambio por la hora mientras está abierta vive en js/app.js.
 *
 *  Regla (v2: siempre automático, sin botón; la misma de app.js → temaDeLaHora();
 *  si cambia, cambiar las dos):
 *   · noche de 6:00 p. m. a 6:00 a. m. (hora Colombia), de día claro.
 *  Depende de: html[data-tema] en css/estilos.css.
 * ===================================================================== */
(function () {
  'use strict';
  // Colombia es UTC−5 todo el año (no cambia de horario)
  var hora = new Date(Date.now() - 5 * 3600 * 1000).getUTCHours();
  var tema = (hora >= 18 || hora < 6) ? 'oscuro' : 'claro';
  document.documentElement.setAttribute('data-tema', tema);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) { meta.setAttribute('content', tema === 'oscuro' ? '#000000' : '#FBF8F1'); }
})();
