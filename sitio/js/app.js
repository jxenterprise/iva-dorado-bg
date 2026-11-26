/* =====================================================================
 *  CALCULADORA DE IVA · RECEPCIÓN · HOTEL DORADO PLAZA BOCAGRANDE
 *  app.js — todo lo que se mueve en la página.
 *
 *  Las cuentas NO están aquí: están en js/iva.js (window.LogicaIVA).
 *  Este archivo maneja la pantalla: los botones del caso y del huésped,
 *  los puntos automáticos mientras se escribe, el resultado, copiar,
 *  el historial del turno, el tema y los avisos.
 *
 *  Módulos (en este orden):
 *   1 Utilidades · 2 Almacén (lo que se guarda en el equipo)
 *   3 Hora de Colombia · 4 Estado
 *   5 Campo del valor (puntos automáticos sin mover el cursor)
 *   6 Calcular y pintar el resultado · 7 Copiar
 *   8 Historial del turno · 9 Tema · 10 Confirmar y aviso · 11 Arranque
 * ===================================================================== */
(function (window, document) {
  'use strict';

  var IVA = window.LogicaIVA;
  var nada = function () {};
  var L = window.DoradoLoader || { seguir: function (p) { return Promise.all(p); } };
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
  var puntos = IVA.conPuntos;

  /* ================================================================
   * 2) ALMACÉN — localStorage con respaldo en memoria
   *    (en modo privado funciona igual; solo no recuerda el historial).
   *    Claves: «iva-dp-bg:ajustes» (tema) e «iva-dp-bg:historial».
   * ================================================================ */
  var PREFIJO = 'iva-dp-bg:';
  var memoria = {};
  var almacenOk = (function () {
    try { var k = PREFIJO + 'prueba'; window.localStorage.setItem(k, '1'); window.localStorage.removeItem(k); return true; } catch (e) { return false; }
  })();
  function leer(k, porDefecto) {
    try {
      var v = window.localStorage.getItem(PREFIJO + k);
      return v ? JSON.parse(v) : porDefecto;
    } catch (e) { return Object.prototype.hasOwnProperty.call(memoria, k) ? memoria[k] : porDefecto; }
  }
  function guardar(k, v) {
    memoria[k] = v;
    try { window.localStorage.setItem(PREFIJO + k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }

  /* ================================================================
   * 3) HORA DE COLOMBIA (UTC−5 todo el año)
   * ================================================================ */
  var OFFSET = 5 * 3600 * 1000;
  var DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  /** «8:42 p. m.» (con espacios que no parten la hora). */
  function horaDe(ms) {
    var d = new Date(ms - OFFSET), h = d.getUTCHours();
    return (h % 12 || 12) + ':' + dos(d.getUTCMinutes()) + (h < 12 ? ' a. m.' : ' p. m.');
  }
  function diaDe(ms) { return new Date(ms - OFFSET).toISOString().slice(0, 10); }
  /** «hoy», «ayer» o «lun 16 nov». */
  function diaTexto(ms) {
    var hoy = diaDe(Date.now()), d = diaDe(ms);
    if (d === hoy) { return 'hoy'; }
    if (d === diaDe(Date.now() - 86400000)) { return 'ayer'; }
    var f = new Date(ms - OFFSET);
    return DIAS[f.getUTCDay()] + ' ' + f.getUTCDate() + ' ' + MESES[f.getUTCMonth()];
  }

  /* ================================================================
   * 4) ESTADO
   *    El caso y el huésped SIEMPRE arrancan en «Solo IVA» + «Colombiano»
   *    (a propósito no se guardan: que nadie herede el ajuste del turno anterior).
   * ================================================================ */
  var MAX_HISTORIAL = 30, HORAS_HISTORIAL = 24;
  var ajustesGuardados = leer('ajustes', {});
  var ajustes = { tema: ajustesGuardados && /^(auto|claro|oscuro)$/.test(ajustesGuardados.tema) ? ajustesGuardados.tema : 'auto' };
  var modo = 'iva', huesped = 'colombiano';
  var actual = null;                                // el último cálculo (lo que devolvió IVA.calcular)
  function entradaSana(x) {
    if (!x || typeof x !== 'object') { return null; }
    var n = function (v) { return typeof v === 'number' && isFinite(v) && v >= 0 ? Math.floor(v) : null; };
    if (n(x.t) == null || n(x.v) == null || n(x.c) == null) { return null; }
    return { t: n(x.t), m: x.m === 'alojamiento' ? 'alojamiento' : 'iva', h: x.h === 'extranjero' ? 'extranjero' : 'colombiano', v: n(x.v), i: n(x.i) || 0, c: n(x.c), r: !!x.r, a: !!x.a };
  }
  var historial = (Array.isArray(leer('historial', [])) ? leer('historial', []) : []).map(entradaSana).filter(Boolean);

  /* ================================================================
   * 5) CAMPO DEL VALOR — los puntos se ponen solos mientras se escribe
   *    (1252600 → 1.252.600) y el cursor no salta. Borrar sobre un punto
   *    borra la cifra de al lado. Pegar acepta «$ 1.252.600», «1,252,600»…
   * ================================================================ */
  var campo = $('#valor');
  function cifras(s) { return String(s).replace(/\D/g, ''); }
  /** Pone el texto con puntos, deja el cursor en su sitio y recalcula. */
  function aplicar(crudo, cursor) {
    var r = IVA.reformatear(crudo, cursor);
    campo.value = r.texto;
    if (document.activeElement === campo) { try { campo.setSelectionRange(r.cursor, r.cursor); } catch (e) { /* nada */ } }
    if (r.recortado) { avisoCampo('Máximo ' + IVA.MAX_DIGITOS + ' cifras.'); }
    calcular();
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
          if (/[.,]/.test(e.data || '')) { avisoCampo('Los puntos se ponen solos, y el valor va en pesos (sin centavos).'); }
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
      if (p.centavos) { avisoCampo('Se quitaron los centavos (,' + p.centavos + '): el valor va en pesos.'); }
      else if (p.recortado) { avisoCampo('Máximo ' + IVA.MAX_DIGITOS + ' cifras.'); }
    });
    campo.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); if (registrar(true)) { aviso('Guardado en el historial.', 1800); } }
      else if (e.key === 'Escape' && campo.value) { e.preventDefault(); borrarValor(); }
    });
    $('#btn-borrar').addEventListener('click', function () { borrarValor(); });
  }
  function borrarValor() {
    campo.value = '';
    calcular();
    campo.focus();
  }

  /* ================================================================
   * 6) CALCULAR Y PINTAR EL RESULTADO
   * ================================================================ */
  var TEXTOS_CAMPO = {
    iva: { etiqueta: 'Valor de la reserva', ayuda: 'El valor total de la reserva, sin IVA. Los puntos se ponen solos.' },
    alojamiento: { etiqueta: 'Precio del alojamiento', ayuda: 'Lo que vale el alojamiento, sin IVA. Los puntos se ponen solos.' }
  };
  function calcular() {
    var d = cifras(campo.value);
    $('#btn-borrar').hidden = !d;
    actual = d ? IVA.calcular(Number(d), modo, huesped) : null;
    pintar(actual);
    programarLector();
    programarRegistro();
  }
  function pintar(r) {
    var t = IVA.tarifaTexto(), etiqueta, monto = '0', detalle, exacto = '', estado = 'listo';
    $('#valor-etiqueta').textContent = TEXTOS_CAMPO[modo].etiqueta;
    $('#valor-ayuda').textContent = TEXTOS_CAMPO[modo].ayuda;
    if (modo === 'iva') { etiqueta = huesped === 'extranjero' ? 'IVA a cobrar' : 'IVA a cobrar (' + t + ')'; }
    else { etiqueta = 'Total a cobrar'; }
    if (!r) {
      estado = 'vacio';
      detalle = modo === 'iva' ? 'Escribe el valor de la reserva.' : 'Escribe el precio del alojamiento.';
      if (huesped === 'extranjero') { detalle += ' Extranjero no residente: sin IVA.'; }
    } else if (modo === 'iva' && r.exento) {
      estado = 'cero';
      detalle = 'Extranjero no residente: no se le cobra IVA.';
    } else if (modo === 'iva') {
      monto = puntos(r.iva);
      detalle = '$ ' + puntos(r.valor) + ' × ' + t + ' = $ ' + puntos(r.iva);
      if (r.redondeado) { exacto = 'IVA exacto: ' + IVA.textoExacto(r) + ' → se cobra ' + puntos(r.iva) + ' (el siguiente peso).'; }
    } else if (r.exento) {
      monto = puntos(r.cobrar);
      detalle = 'Solo el alojamiento: sin IVA (extranjero no residente).';
    } else {
      monto = puntos(r.cobrar);
      detalle = 'Alojamiento $ ' + puntos(r.valor) + ' + IVA ' + t + ' $ ' + puntos(r.iva);
      if (r.redondeado) { exacto = 'IVA exacto: ' + IVA.textoExacto(r) + ' → ' + puntos(r.iva) + ' (el siguiente peso).'; }
    }
    if (r && r.cobrar === 0) { estado = 'cero'; }
    $('#resultado').setAttribute('data-estado', estado);
    $('#res-etiqueta').textContent = etiqueta;
    $('#res-monto').textContent = monto;
    $('#res-detalle').textContent = detalle;
    var ex = $('#res-exacto');
    ex.textContent = exacto; ex.hidden = !exacto;
    var sePuede = !!(r && r.cobrar > 0);
    $('#btn-copiar').disabled = !sePuede;
    $('#btn-copiar-sin').disabled = !sePuede;
  }
  /* lo que oye un lector de pantalla: cuando se deja de escribir, no en cada tecla */
  var tLector = 0;
  function programarLector() {
    clearTimeout(tLector);
    tLector = setTimeout(function () {
      var r = actual;
      $('#res-lector').textContent = !r ? '' : $('#res-etiqueta').textContent + ': ' + puntos(r.cobrar) + ' pesos.' +
        (r.redondeado && !r.exento ? ' Redondeado hacia arriba al siguiente peso.' : '');
    }, 900);
  }
  function brillar() {
    var c = $('#resultado');
    c.classList.remove('resultado--brilla');
    void c.offsetWidth;                              // reinicia la animación
    c.classList.add('resultado--brilla');
  }
  function eventosOpciones() {
    Array.prototype.forEach.call(document.querySelectorAll('input[name="modo"]'), function (r) {
      r.addEventListener('change', function () { if (this.checked) { modo = this.value; calcular(); brillar(); } });
    });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="huesped"]'), function (r) {
      r.addEventListener('change', function () { if (this.checked) { huesped = this.value; calcular(); brillar(); } });
    });
  }

  /* ================================================================
   * 7) COPIAR — «270.750» (con puntos) o «270750» (sin puntos, para
   *    sistemas que no aceptan puntos). Copiar también lo guarda en el historial.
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
  function avisoCopia(bien, texto) {
    if (bien) { aviso('Copiado: ' + texto, 2200); } else { aviso('No se pudo copiar: selecciona el número y cópialo a mano.', 4000); }
  }
  function eventosCopiar() {
    $('#btn-copiar').addEventListener('click', function () {
      if (!actual || actual.cobrar <= 0) { return; }
      var texto = puntos(actual.cobrar);
      registrar(true);
      copiar(texto).then(function (bien) { avisoCopia(bien, texto); });
    });
    $('#btn-copiar-sin').addEventListener('click', function () {
      if (!actual || actual.cobrar <= 0) { return; }
      var texto = String(actual.cobrar);
      registrar(true);
      copiar(texto).then(function (bien) { avisoCopia(bien, texto); });
    });
    $('#lista-historial').addEventListener('click', function (e) {
      var b = e.target.closest('[data-copiar]');
      if (!b) { return; }
      var texto = b.getAttribute('data-copiar');
      copiar(texto).then(function (bien) { avisoCopia(bien, texto); });
    });
  }

  /* ================================================================
   * 8) HISTORIAL DEL TURNO — últimas 24 horas, máximo 30, solo en este
   *    equipo. No se guarda en cada tecla:
   *     · AUTOMÁTICO: cuando el valor se queda quieto 2,5 s (o al salir de
   *       la página). Si se sigue escribiendo o corrigiendo el MISMO valor
   *       (o solo se cambia de botón) en menos de 90 s, se actualiza esa
   *       misma línea en vez de llenar el historial de pedacitos.
   *     · CONFIRMADO: al copiar o al dar Enter. Lo confirmado ya no se pisa.
   * ================================================================ */
  var ESPERA_GUARDADO = 2500, VENTANA_MISMO = 90000;
  var tRegistro = 0;
  function programarRegistro() {
    clearTimeout(tRegistro);
    if (actual && actual.valor > 0) { tRegistro = setTimeout(function () { registrar(false); }, ESPERA_GUARDADO); }
  }
  /** ¿«b» es el mismo cálculo que se sigue escribiendo o corrigiendo («142» → «1.425.000»)? */
  function relacionados(u, e) {
    var x = String(u.v), y = String(e.v);
    if (x === y) { return true; }
    return u.m === e.m && u.h === e.h && (x.indexOf(y) === 0 || y.indexOf(x) === 0);
  }
  var NOMBRE_MODO = { iva: 'Solo IVA', alojamiento: 'Alojamiento + IVA' };
  var NOMBRE_HUESPED = { colombiano: 'Colombiano', extranjero: 'Extranjero' };
  function podar() {
    var limite = Date.now() - HORAS_HISTORIAL * 3600 * 1000;
    historial = historial.filter(function (x) { return x.t >= limite; }).slice(0, MAX_HISTORIAL);
  }
  /** Guarda el cálculo en pantalla (confirmado = al copiar o con Enter). Devuelve true si había algo que guardar. */
  function registrar(confirmado) {
    clearTimeout(tRegistro);
    if (!actual || actual.valor <= 0) { return false; }
    var e = { t: Date.now(), m: actual.modo, h: actual.huesped, v: actual.valor, i: actual.iva, c: actual.cobrar, r: actual.redondeado, a: !confirmado };
    var u = historial[0];
    if (u && u.m === e.m && u.h === e.h && u.v === e.v) {             // el mismo cálculo: solo se actualiza la hora
      u.t = e.t; if (confirmado) { u.a = false; }
    } else if (u && u.a && e.t - u.t < VENTANA_MISMO && relacionados(u, e)) {
      historial[0] = e;                                                // se siguió escribiendo o se cambió de botón: se reemplaza
    } else {
      historial.unshift(e);
    }
    podar();
    guardar('historial', historial);
    pintarHistorial();
    return true;
  }
  function pintarHistorial() {
    podar();
    $('#historial-vacio').hidden = historial.length > 0;
    $('#historial-nota').hidden = !historial.length;
    $('#historial-nota-texto').textContent = almacenOk
      ? 'Se guardan los cálculos de las últimas ' + HORAS_HISTORIAL + ' horas (máximo ' + MAX_HISTORIAL + '), solo en este equipo.'
      : 'Este navegador no deja guardar (¿modo incógnito?): el historial dura solo mientras esta página esté abierta.';
    $('#lista-historial').innerHTML = historial.map(function (x) {
      var cobro = '$ ' + puntos(x.c);
      var que = x.m === 'iva' ? (x.h === 'extranjero' ? 'sin IVA' : 'IVA') : 'total';
      return '<li><span class="historial__info">' +
        '<span class="historial__cobro">' + esc(cobro) + ' <small class="historial__meta">' + esc(que) + '</small></span>' +
        '<span class="historial__meta">' + esc(diaTexto(x.t) === 'hoy' ? horaDe(x.t) : diaTexto(x.t) + ' ' + horaDe(x.t)) + ' · ' +
          esc(NOMBRE_MODO[x.m]) + ' · ' + esc(NOMBRE_HUESPED[x.h]) + ' · valor $ ' + esc(puntos(x.v)) + (x.r && x.h !== 'extranjero' ? ' · redondeado' : '') + '</span></span>' +
        (x.c > 0 ? '<button type="button" class="boton boton--secundario boton--chico" data-copiar="' + esc(puntos(x.c)) + '" aria-label="Copiar ' + esc(puntos(x.c)) + '">Copiar</button>' : '') +
        '</li>';
    }).join('');
  }
  function eventosHistorial() {
    $('#btn-borrar-historial').addEventListener('click', function () {
      confirmar('¿Borrar todo el historial de este equipo?', 'Borrar').then(function (si) {
        if (!si) { return; }
        historial = []; guardar('historial', historial); pintarHistorial(); aviso('Historial borrado.', 2000);
      });
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { registrar(false); } });
  }

  /* ================================================================
   * 9) TEMA — automático (noche de 6 p. m. a 6 a. m.), claro o noche.
   *    La noche es NEGRA de verdad (estilos.css, sección 1). Misma regla
   *    que js/tema.js: si cambia, cambiar las dos.
   * ================================================================ */
  function temaEfectivo() {
    if (ajustes.tema === 'claro' || ajustes.tema === 'oscuro') { return ajustes.tema; }
    var h = new Date(Date.now() - OFFSET).getUTCHours();
    return (h >= 18 || h < 6) ? 'oscuro' : 'claro';
  }
  function aplicarTema() {
    var t = temaEfectivo();
    if (document.documentElement.getAttribute('data-tema') !== t) { document.documentElement.setAttribute('data-tema', t); }
    var meta = $('meta[name="theme-color"]');
    if (meta) { meta.setAttribute('content', t === 'oscuro' ? '#000000' : '#FBF8F1'); }
    var nombres = { auto: 'automático', claro: 'claro', oscuro: 'noche' };
    $('#btn-tema-texto').textContent = 'Tema: ' + nombres[ajustes.tema] + (ajustes.tema === 'auto' ? (t === 'oscuro' ? ' (noche)' : ' (día)') : '');
  }
  function eventosTema() {
    $('#btn-tema').addEventListener('click', function () {
      ajustes.tema = { auto: 'claro', claro: 'oscuro', oscuro: 'auto' }[ajustes.tema] || 'auto';
      guardar('ajustes', ajustes); aplicarTema();
    });
    setInterval(function () { if (ajustes.tema === 'auto') { aplicarTema(); } }, 60000);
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
   * 11) ARRANQUE
   * ================================================================ */
  function iniciar() {
    aplicarTema();
    // la tarifa sale de js/iva.js (un solo lugar) en todos los textos de la página
    Array.prototype.forEach.call(document.querySelectorAll('.tarifa'), function (el) { el.textContent = IVA.tarifaTexto(); });
    // siempre arranca limpio y en Solo IVA + Colombiano (el navegador a veces recuerda lo último)
    $('#modo-iva').checked = true; $('#huesped-colombiano').checked = true; campo.value = '';
    eventosCampo(); eventosOpciones(); eventosCopiar(); eventosHistorial(); eventosTema();
    calcular();
    pintarHistorial();
    var letras = [];
    if (document.fonts && document.fonts.ready) { letras.push(Promise.resolve(document.fonts.ready).catch(nada)); }
    L.seguir(letras.length ? letras : [Promise.resolve()], { mensaje: 'Preparando la calculadora…' });
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', iniciar); } else { iniciar(); }
})(window, document);
