/* =====================================================================
 *  CALCULADORA DE IVA · RECEPCIÓN · HOTEL DORADO PLAZA BOCAGRANDE
 *  app.js — todo lo que se mueve en la página.
 *
 *  Las cuentas NO están aquí: están en js/iva.js (window.LogicaIVA).
 *  Este archivo maneja la pantalla (v2, pedido de JX: «solo sacar el IVA»):
 *  los puntos automáticos mientras se escribe, «Calcular» con la rueda de
 *  carga, el resultado, copiar, el historial, el tema por la hora y los avisos.
 *
 *  Módulos (en este orden):
 *   1 Utilidades · 2 Almacén (lo que se guarda en el equipo)
 *   3 Hora de Colombia · 4 Rueda (pantalla de carga ~2,5 s)
 *   5 Campo del valor (puntos automáticos sin mover el cursor)
 *   6 Calcular y mostrar el resultado · 7 Copiar · 8 Historial
 *   9 Tema por la hora · 10 Confirmar y aviso · 11 Arranque
 * ===================================================================== */
(function (window, document) {
  'use strict';

  var IVA = window.LogicaIVA;
  if (!IVA) { return; }

  /* ================================================================
   * 1) UTILIDADES
   * ================================================================ */
  function $(sel) { return document.querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function cifras(s) { return String(s).replace(/\D/g, ''); }
  var puntos = IVA.conPuntos;

  /* ================================================================
   * 2) ALMACÉN — localStorage con respaldo en memoria
   *    (en modo privado funciona igual; solo no recuerda el historial).
   *    Clave: «iva-dp-bg:historial».
   * ================================================================ */
  var PREFIJO = 'iva-dp-bg:';
  var memoria = {};
  function leer(k, porDefecto) {
    try {
      var v = window.localStorage.getItem(PREFIJO + k);
      return v ? JSON.parse(v) : porDefecto;
    } catch (e) { return Object.prototype.hasOwnProperty.call(memoria, k) ? memoria[k] : porDefecto; }
  }
  function guardar(k, v) {
    memoria[k] = v;
    try { window.localStorage.setItem(PREFIJO + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento: queda en memoria */ }
  }

  /* ================================================================
   * 3) HORA DE COLOMBIA (UTC−5 todo el año)
   * ================================================================ */
  var OFFSET = 5 * 3600 * 1000;
  var DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  /** Hora exacta: «8:42:15 p. m.» */
  function horaDe(ms) {
    var d = new Date(ms - OFFSET), h = d.getUTCHours();
    return (h % 12 || 12) + ':' + dos(d.getUTCMinutes()) + ':' + dos(d.getUTCSeconds()) + (h < 12 ? ' a. m.' : ' p. m.');
  }
  /** Día y fecha: «Jueves 26 nov 2026» */
  function fechaDe(ms) {
    var f = new Date(ms - OFFSET);
    return DIAS[f.getUTCDay()] + ' ' + f.getUTCDate() + ' ' + MESES[f.getUTCMonth()] + ' ' + f.getUTCFullYear();
  }

  /* ================================================================
   * 4) RUEDA — la pantalla de carga «Trazo de oro» al entrar y al calcular.
   *    El logo se dibuja de 0 a 100 % en LLENADO ms, se queda un instante
   *    completo (PAUSA) y se va con su destello: en total ~2,5 s (pedido de
   *    JX: «que gire completo y se complete, que no demore mucho»).
   *    Si el cargador no está (archivo que no cargó), todo sigue sin esperar.
   * ================================================================ */
  var LLENADO = 1150, PAUSA = 150;                  // + ~1,2 s de salida (destello y enfoque) ≈ 2,5 s en total
  var L = window.DoradoLoader;
  var girando = false;
  /** Muestra la rueda, la llena hasta el 100 % y llama a «alSalir» cuando empieza a irse. */
  function girar(mensaje, alSalir) {
    if (!L || !L.mostrar) { alSalir(); return; }
    girando = true;
    L.mostrar({ motivo: 'rueda', mensaje: mensaje });
    var t0 = Date.now();
    L.progreso(0);
    var reloj = setInterval(function () {
      var p = Math.min(100, (Date.now() - t0) / LLENADO * 100);
      L.progreso(p);
      if (p < 100) { return; }
      clearInterval(reloj);
      setTimeout(function () {
        alSalir();
        L.ocultar({ motivo: 'rueda' });
        L.progreso(null);
        girando = false;
      }, PAUSA);
    }, 40);
  }

  /* ================================================================
   * 5) CAMPO DEL VALOR — los puntos se ponen solos mientras se escribe
   *    (1252600 → 1.252.600) y el cursor no salta. Borrar sobre un punto
   *    borra la cifra de al lado. Pegar acepta «$ 1.252.600», «1,252,600»…
   * ================================================================ */
  var campo = $('#valor');
  /** Pone el texto con puntos, deja el cursor en su sitio y esconde el resultado viejo. */
  function aplicar(crudo, cursor) {
    var r = IVA.reformatear(crudo, cursor);
    campo.value = r.texto;
    if (document.activeElement === campo) { try { campo.setSelectionRange(r.cursor, r.cursor); } catch (e) { /* nada */ } }
    if (r.recortado) { avisoCampo('Máximo ' + IVA.MAX_DIGITOS + ' cifras.'); }
    alCambiarValor();
  }
  var tAvisoCampo = 0;
  function avisoCampo(texto) {
    var p = $('#valor-aviso');
    p.textContent = texto; p.hidden = false;
    clearTimeout(tAvisoCampo);
    tAvisoCampo = setTimeout(function () { p.hidden = true; }, 4200);
  }
  function eventosCampo() {
    campo.addEventListener('beforeinput', function (e) {
      var tipo = e.inputType || '', v = campo.value, a = campo.selectionStart, b = campo.selectionEnd;
      if (a == null || b == null) { return; }
      if (tipo === 'insertText' || tipo === 'insertReplacementText') {
        var d = cifras(e.data || '');
        if (!d) {                                                      // letras, puntos, comas: no se escriben
          e.preventDefault();
          if (/[.,]/.test(e.data || '')) { avisoCampo('Los puntos se ponen solos y el valor va sin centavos.'); }
          return;
        }
        if (cifras(v.slice(0, a)).length + cifras(v.slice(b)).length + d.length > IVA.MAX_DIGITOS) {
          e.preventDefault(); avisoCampo('Máximo ' + IVA.MAX_DIGITOS + ' cifras.'); return;
        }
        if (d !== e.data) { e.preventDefault(); aplicar(v.slice(0, a) + d + v.slice(b), a + d.length); }
        return;
      }
      // borrar justo sobre un punto: se borra la cifra de al lado (si no, el punto volvería a salir)
      if (a === b && tipo === 'deleteContentBackward' && a > 0 && v.charAt(a - 1) === '.') {
        e.preventDefault(); aplicar(v.slice(0, a - 2) + v.slice(a - 1), Math.max(0, a - 2)); return;
      }
      if (a === b && tipo === 'deleteContentForward' && v.charAt(a) === '.') {
        e.preventDefault(); aplicar(v.slice(0, a + 1) + v.slice(a + 2), a);
      }
    });
    campo.addEventListener('input', function () { aplicar(campo.value, campo.selectionStart); });
    campo.addEventListener('paste', function (e) {
      var datos = e.clipboardData || window.clipboardData;
      if (!datos) { return; }
      e.preventDefault();
      var p = IVA.leer(datos.getData('text'));
      var v = campo.value, a = campo.selectionStart || 0, b = campo.selectionEnd || 0;
      aplicar(v.slice(0, a) + p.digitos + v.slice(b), a + p.digitos.length);
      if (p.centavos) { avisoCampo('Se quitaron los centavos (,' + p.centavos + ').'); }
      else if (p.recortado) { avisoCampo('Máximo ' + IVA.MAX_DIGITOS + ' cifras.'); }
    });
    campo.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); calcular(); }
      else if (e.key === 'Escape' && campo.value) { e.preventDefault(); borrarValor(); }
    });
    $('#btn-borrar').addEventListener('click', function () { borrarValor(); });
  }
  function borrarValor() {
    campo.value = '';
    alCambiarValor();
    campo.focus();
  }

  /* ================================================================
   * 6) CALCULAR Y MOSTRAR EL RESULTADO
   *    El resultado solo se ve después de «Calcular» y se esconde apenas
   *    se cambia el valor (así nunca queda en pantalla un IVA de otro valor).
   * ================================================================ */
  var actual = null;                                // el último cálculo mostrado
  function alCambiarValor() {
    var hay = Number(cifras(campo.value)) > 0;
    $('#btn-borrar').hidden = !campo.value;
    $('#btn-calcular').disabled = !hay;
    if (actual) { actual = null; $('#resultado').hidden = true; $('#res-lector').textContent = ''; }
  }
  function calcular() {
    var v = Number(cifras(campo.value));
    if (girando || !(v > 0)) { return; }
    var r = IVA.calcular(v);
    campo.blur();                                   // en el celular se cierra el teclado y se ve el resultado
    girar('Calculando el IVA…', function () {
      actual = r;
      $('#res-monto').textContent = puntos(r.iva);
      $('#resultado').classList.toggle('resultado--largo', puntos(r.iva).length > 11);   // 100.000.000+: letra más chica para que quepa en un renglón
      $('#resultado').hidden = false;
      $('#res-lector').textContent = 'IVA: ' + puntos(r.iva) + ' pesos.';
      registrar(r);
    });
  }

  /* ================================================================
   * 7) COPIAR — el IVA con puntos («270.750»).
   * ================================================================ */
  function copiar(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(texto).then(function () { return true; }, function () { return copiarViejo(texto); });
    }
    return Promise.resolve(copiarViejo(texto));
  }
  function copiarViejo(texto) {
    var t = document.createElement('textarea');
    t.value = texto; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.top = '-1000px'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    var bien = false;
    try { bien = document.execCommand('copy'); } catch (e) { bien = false; }
    t.remove();
    return bien;
  }
  function eventosBotones() {
    $('#btn-calcular').addEventListener('click', calcular);
    $('#btn-copiar').addEventListener('click', function () {
      if (!actual) { return; }
      var texto = puntos(actual.iva);
      copiar(texto).then(function (bien) {
        if (bien) { aviso('Copiado: ' + texto, 2200); } else { aviso('No se pudo copiar: selecciona el número y cópialo a mano.', 4000); }
      });
    });
  }

  /* ================================================================
   * 8) HISTORIAL — últimas 24 horas, máximo 30, solo en este equipo.
   *    Se guarda uno cada vez que se calcula; si se calcula otra vez el
   *    mismo valor seguido, solo se actualiza la hora de esa línea.
   *    Cada línea: { t: hora (ms), v: valor de la reserva, i: IVA }.
   * ================================================================ */
  var MAX_HISTORIAL = 30, HORAS_HISTORIAL = 24;
  /** Deja solo líneas válidas; el IVA se vuelve a sacar del valor (también sirve para las de la v1). */
  function entradaSana(x) {
    if (!x || typeof x !== 'object') { return null; }
    var n = function (v) { return typeof v === 'number' && isFinite(v) && v > 0 ? Math.floor(v) : null; };
    if (n(x.t) == null || n(x.v) == null) { return null; }
    return { t: n(x.t), v: n(x.v), i: IVA.calcular(n(x.v)).iva };
  }
  var guardado = leer('historial', []);
  var historial = (Array.isArray(guardado) ? guardado : []).map(entradaSana).filter(Boolean);
  function podar() {
    var limite = Date.now() - HORAS_HISTORIAL * 3600 * 1000;
    historial = historial.filter(function (x) { return x.t >= limite; }).slice(0, MAX_HISTORIAL);
  }
  function registrar(r) {
    var u = historial[0];
    if (u && u.v === r.valor) { u.t = Date.now(); }
    else { historial.unshift({ t: Date.now(), v: r.valor, i: r.iva }); }
    podar();
    guardar('historial', historial);
    pintarHistorial();
  }
  function pintarHistorial() {
    podar();
    $('#historial-vacio').hidden = historial.length > 0;
    $('#historial-nota').hidden = !historial.length;
    $('#lista-historial').innerHTML = historial.map(function (x) {
      return '<li><span class="historial__cobro">$ ' + esc(puntos(x.i)) + ' <small class="historial__meta">IVA ' + esc(IVA.tarifaTexto()) + '</small></span>' +
        '<span class="historial__valor">Valor de la reserva: $ ' + esc(puntos(x.v)) + '</span>' +
        '<span class="historial__meta">' + esc(fechaDe(x.t)) + ' · ' + esc(horaDe(x.t)) + '</span></li>';
    }).join('');
  }
  function eventosHistorial() {
    $('#btn-borrar-historial').addEventListener('click', function () {
      confirmar('¿Borrar todo el historial de este equipo?', 'Borrar').then(function (si) {
        if (!si) { return; }
        historial = []; guardar('historial', historial); pintarHistorial(); aviso('Historial borrado.', 2000);
      });
    });
  }

  /* ================================================================
   * 9) TEMA POR LA HORA — noche (negro) de 6 p. m. a 6 a. m., sin botón.
   *    Misma regla que js/tema.js: si cambia, cambiar las dos.
   * ================================================================ */
  function temaDeLaHora() {
    var h = new Date(Date.now() - OFFSET).getUTCHours();
    return (h >= 18 || h < 6) ? 'oscuro' : 'claro';
  }
  function aplicarTema() {
    var t = temaDeLaHora();
    if (document.documentElement.getAttribute('data-tema') !== t) { document.documentElement.setAttribute('data-tema', t); }
    var meta = $('meta[name="theme-color"]');
    if (meta) { meta.setAttribute('content', t === 'oscuro' ? '#000000' : '#FBF8F1'); }
  }

  /* ================================================================
   * 10) CONFIRMAR Y AVISO FLOTANTE
   * ================================================================ */
  function confirmar(texto, si) {
    return new Promise(function (ok) {
      var dlg = $('#dlg-confirmar');
      $('#conf-texto').textContent = texto;
      $('#conf-si').textContent = si || 'Sí';
      function fin(v) {
        $('#conf-si').removeEventListener('click', alSi); $('#conf-no').removeEventListener('click', alNo); dlg.removeEventListener('cancel', alNo);
        if (dlg.open && dlg.close) { dlg.close(); } else { dlg.removeAttribute('open'); }
        ok(v);
      }
      function alSi() { fin(true); }
      function alNo(e) { if (e && e.preventDefault) { e.preventDefault(); } fin(false); }
      $('#conf-si').addEventListener('click', alSi); $('#conf-no').addEventListener('click', alNo); dlg.addEventListener('cancel', alNo);
      if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
      setTimeout(function () { $('#conf-no').focus(); }, 30);
    });
  }
  var tAviso = 0;
  function aviso(texto, ms) {
    var el = $('#aviso');
    el.textContent = texto;
    el.hidden = false;
    el.classList.remove('aviso--fuera');
    clearTimeout(tAviso);
    tAviso = setTimeout(function () {
      el.classList.add('aviso--fuera');
      tAviso = setTimeout(function () { el.hidden = true; }, 260);
    }, ms || 2400);
  }

  /* ================================================================
   * 11) ARRANQUE — la rueda gira completa al entrar, cada vez.
   * ================================================================ */
  function iniciar() {
    aplicarTema();
    setInterval(aplicarTema, 60000);
    // la tarifa sale de js/iva.js (un solo lugar)
    Array.prototype.forEach.call(document.querySelectorAll('.tarifa'), function (el) { el.textContent = IVA.tarifaTexto(); });
    campo.value = '';                               // siempre arranca limpio (el navegador a veces recuerda lo último)
    eventosCampo(); eventosBotones(); eventosHistorial();
    alCambiarValor();
    pintarHistorial();
    girar('Preparando la calculadora…', function () {});
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', iniciar); } else { iniciar(); }
})(window, document);
