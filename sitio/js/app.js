/* =====================================================================
 *  CALCULADORA DE IVA · RECEPCIÓN · HOTEL DORADO PLAZA BOCAGRANDE
 *  app.js — todo lo que se mueve en la página.
 *
 *  Las cuentas NO están aquí: están en js/iva.js (window.LogicaIVA).
 *  Este archivo maneja la pantalla (v1.0, pedido de JX: «solo sacar el IVA»):
 *  los puntos automáticos mientras se escribe, «Calcular» con la rueda de
 *  carga, el resultado, copiar, el historial por días y los avisos.
 *  La página es SIEMPRE CLARA (el modo noche se eliminó en la v1.0).
 *
 *  v1.2: el historial es COMPARTIDO entre todos los equipos de recepción
 *  (base D1 de Cloudflare a través de /api/, con PIN). Las CUENTAS siguen
 *  haciéndose aquí, en el equipo; al servidor solo va el valor, la hora y
 *  quién calculó, para el historial. Sin internet todo sigue funcionando:
 *  la línea queda «sin subir» y se sube sola cuando vuelve la conexión.
 *
 *  Módulos (en este orden):
 *   1 Utilidades · 2 Almacén (lo que se guarda en el equipo)
 *   3 Hora de Colombia · 4 Rueda (pantalla de carga ~2,5 s)
 *   5 Campo del valor (puntos automáticos sin mover el cursor)
 *   6 Calcular y mostrar el resultado · 7 Copiar
 *   8 Historial compartido por días (desplegables) · 9 Servidor (subir y
 *   bajar el historial) · 10 Entrar (PIN y quién calcula) · 11 Aviso ·
 *   12 Crédito (pausa su animación si no se ve) · 13 Arranque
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
   *    (en modo privado funciona igual; solo no recuerda nada al cerrar).
   *    Claves: «iva-dp-bg:historial» (copia del historial compartido + lo
   *    que falta subir), «iva-dp-bg:acceso» (PIN, quién calcula y la lista
   *    de nombres), «iva-dp-bg:cursor» (hasta dónde se bajó) e
   *    «iva-dp-bg:ultimo» (el último cálculo de este equipo).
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
  /** Clave del día en Colombia: «2026-11-26» (para agrupar el historial). */
  function diaDe(ms) { return new Date(ms - OFFSET).toISOString().slice(0, 10); }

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
   * 8) HISTORIAL COMPARTIDO POR DÍAS — últimos 30 días, de TODOS los
   *    equipos de recepción (v1.2, respuestas de JX: D1 + PIN + nombre +
   *    30 días sin borrar + guardar sin internet y subir después).
   *    Cada línea: { id, t: hora (ms), v: valor, i: IVA, n: quién calculó,
   *    p: true si todavía no se sube }. Este equipo guarda una COPIA para
   *    verla al instante y sin internet; la base manda (módulo 9).
   *    Si este equipo calcula otra vez el mismo valor seguido, se actualiza
   *    la hora de esa misma línea (mismo id) en vez de repetirla.
   *    En pantalla se agrupa por día (hora de Colombia) en desplegables:
   *    el de HOY abierto y los anteriores cerrados; cada cabecera dice
   *    «Hoy · Jueves 26 nov 2026» + cuántos cálculos y el IVA total.
   *    Si la persona abre o cierra un día, se respeta mientras la página
   *    esté abierta. A medianoche «Hoy» pasa solo a «Ayer».
   *    Nadie lo borra desde la web: lo de más de 30 días se va solo.
   * ================================================================ */
  var DIAS_HISTORIAL = 30, MAX_HISTORIAL = 5000;    // 5000 = tope de seguridad (~400 KB), no se alcanza en 30 días normales
  var abiertos = {};                                // día → true/false si la persona lo abrió o cerró a mano
  var FLECHA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /** Un id al azar para cada cálculo (así, si se sube dos veces, la base no lo repite). */
  function nuevoId() {
    var b = new Uint8Array(12), t = '';
    if (window.crypto && window.crypto.getRandomValues) { window.crypto.getRandomValues(b); }
    else { for (var k = 0; k < b.length; k++) { b[k] = Math.floor(Math.random() * 256); } }
    for (var j = 0; j < b.length; j++) { t += (b[j] < 16 ? '0' : '') + b[j].toString(16); }
    return t;
  }
  /**
   * Deja solo líneas válidas; el IVA se vuelve a sacar del valor.
   * Las líneas de antes de la v1.2 (sin id) se quedan como «sin nombre» y
   * pendientes: así lo que ya tenía cada equipo se sube UNA vez a la base.
   */
  function entradaSana(x) {
    if (!x || typeof x !== 'object') { return null; }
    var n = function (v) { return typeof v === 'number' && isFinite(v) && v > 0 ? Math.floor(v) : null; };
    if (n(x.t) == null || n(x.v) == null) { return null; }
    var vieja = typeof x.id !== 'string' || !x.id;
    return {
      id: vieja ? nuevoId() : x.id, t: n(x.t), v: n(x.v), i: IVA.calcular(n(x.v)).iva,
      n: typeof x.n === 'string' ? x.n : '', p: vieja ? true : !!x.p
    };
  }
  var guardado = leer('historial', []);
  var historial = (Array.isArray(guardado) ? guardado : []).map(entradaSana).filter(Boolean);
  function ordenar() { historial.sort(function (a, b) { return b.t - a.t; }); }
  /** Deja solo los días de hoy y los 29 anteriores (días de calendario en Colombia). */
  function podar() {
    var primerDia = diaDe(Date.now() - (DIAS_HISTORIAL - 1) * 86400000);
    historial = historial.filter(function (x) { return diaDe(x.t) >= primerDia; }).slice(0, MAX_HISTORIAL);
  }
  function guardarHistorial() { podar(); guardar('historial', historial); }
  function buscar(id) {
    for (var k = 0; k < historial.length; k++) { if (historial[k].id === id) { return historial[k]; } }
    return null;
  }
  function registrar(r) {
    var ultimo = leer('ultimo', null), ahora = Date.now();
    var linea = ultimo && ultimo.v === r.valor ? buscar(ultimo.id) : null;
    if (linea) { linea.t = ahora; linea.n = acceso.nombre || ''; linea.p = true; }
    else {
      linea = { id: nuevoId(), t: ahora, v: r.valor, i: r.iva, n: acceso.nombre || '', p: true };
      historial.push(linea);
    }
    guardar('ultimo', { id: linea.id, v: r.valor });
    ordenar(); guardarHistorial(); pintarHistorial();
    sincronizar(false);
  }
  function pintarHistorial() {
    podar();
    $('#historial-vacio').hidden = historial.length > 0;
    // agrupar por día (el historial ya va del más nuevo al más viejo)
    var hoy = diaDe(Date.now()), ayer = diaDe(Date.now() - 86400000), grupos = [], porDia = {}, sinSubir = 0;
    historial.forEach(function (x) {
      var d = diaDe(x.t);
      if (!porDia[d]) { porDia[d] = { dia: d, lineas: [], total: 0 }; grupos.push(porDia[d]); }
      porDia[d].lineas.push(x); porDia[d].total += x.i;
      if (x.p) { sinSubir++; }
    });
    $('#lista-historial').innerHTML = grupos.map(function (g) {
      var nombre = (g.dia === hoy ? 'Hoy · ' : g.dia === ayer ? 'Ayer · ' : '') + fechaDe(g.lineas[0].t);
      var abierto = Object.prototype.hasOwnProperty.call(abiertos, g.dia) ? abiertos[g.dia] : g.dia === hoy;
      var n = g.lineas.length;
      return '<details class="historial-dia" data-dia="' + esc(g.dia) + '"' + (abierto ? ' open' : '') + '>' +
        '<summary class="historial-dia__cabeza"><span class="historial-dia__texto">' +
          '<span class="historial-dia__fecha">' + esc(nombre) + '</span>' +
          '<span class="historial-dia__resumen">' + n + (n === 1 ? ' cálculo' : ' cálculos') + ' · IVA total <strong>$\u00A0' + esc(puntos(g.total)) + '</strong></span>' +
        '</span><span class="historial-dia__flecha">' + FLECHA + '</span></summary>' +
        '<ul class="historial">' + g.lineas.map(function (x) {
          return '<li><span class="historial__cobro">$\u00A0' + esc(puntos(x.i)) + ' <small class="historial__meta">IVA ' + esc(IVA.tarifaTexto()) + '</small></span>' +
            '<span class="historial__valor">Valor de la reserva: $\u00A0' + esc(puntos(x.v)) + '</span>' +
            '<span class="historial__meta">' + esc(horaDe(x.t)) + ' · ' + esc(x.n || 'sin nombre') +
              (x.p ? ' · <span class="historial__pendiente">sin subir</span>' : '') + '</span></li>';
        }).join('') + '</ul></details>';
    }).join('');
    var nota = 'Compartido entre los equipos de recepción: últimos ' + DIAS_HISTORIAL + ' días.';
    if (sinSubir) { nota += ' ' + sinSubir + (sinSubir === 1 ? ' cálculo sin subir' : ' cálculos sin subir') + ': se suben solos cuando haya internet.'; }
    if (!acceso.pin) { nota = 'Para ver el historial de recepción, entra con el PIN (recarga la página).'; }
    $('#historial-nota').textContent = nota;
    $('#historial-nota').hidden = false;
  }
  function eventosHistorial() {
    // cuando la PERSONA abre o cierra un día (clic, toque, Enter o espacio sobre la cabecera):
    // se recuerda mientras la página esté abierta y se anima suave (solo ese día, solo esa vez).
    // No se usa el evento «toggle»: también salta al repintar, y la animación se repetiría sola.
    $('#lista-historial').addEventListener('click', function (e) {
      var cabeza = e.target.closest ? e.target.closest('summary') : null;
      if (!cabeza) { return; }
      var dia = cabeza.parentNode;
      abiertos[dia.getAttribute('data-dia')] = !dia.open;          // el clic todavía no lo cambió: queda al revés
      dia.classList.add('historial-dia--animar');
    });
    $('#lista-historial').addEventListener('animationend', function (e) {
      var dia = e.target.closest ? e.target.closest('.historial-dia') : null;
      if (dia) { dia.classList.remove('historial-dia--animar'); }
    });
  }

  /* ================================================================
   * 9) SERVIDOR — sube lo pendiente y baja lo nuevo de los otros equipos.
   *    · Al abrir: sube lo pendiente y baja los 30 días completos.
   *    · Después, cada REVISAR ms (con la página a la vista), al volver
   *      el internet y al calcular: sube lo pendiente y baja SOLO lo que
   *      cambió (?desde=cursor), para leer poquitas filas de la base.
   *    · PIN cambiado (401): se pide otra vez. Sin internet: no pasa nada,
   *      lo pendiente queda marcado «sin subir» y se reintenta solo.
   *    Rutas: functions/api/historial.js (GET y POST) y entrar.js.
   * ================================================================ */
  var REVISAR = 30000, LOTE = 200;
  var sincronizando = false, otraVez = false, completoPendiente = false;
  /** Llama a /api/… con el PIN. Siempre resuelve: { ok, estado, datos } (estado 0 = sin internet). */
  function api(metodo, ruta, cuerpo, pin) {
    if (!window.fetch) { return Promise.resolve({ ok: false, estado: 0, datos: {} }); }
    var opciones = { method: metodo, headers: { 'X-Pin': pin || acceso.pin || '' }, cache: 'no-store', credentials: 'same-origin' };
    if (cuerpo) { opciones.headers['Content-Type'] = 'application/json'; opciones.body = JSON.stringify(cuerpo); }
    return window.fetch(ruta, opciones).then(function (res) {
      return res.json().then(function (d) { return d; }, function () { return {}; }).then(function (d) {
        return { ok: res.ok, estado: res.status, datos: d || {} };
      });
    }, function () { return { ok: false, estado: 0, datos: {} }; });
  }
  /** Si el servidor dice que el PIN ya no sirve, se pide de nuevo. Devuelve true si hubo que pedirlo. */
  function pinRechazado(r) {
    if (r.estado !== 401) { return false; }
    acceso.pin = ''; guardar('acceso', acceso);
    abrirAcceso('pin', 'El PIN cambió. Escribe el nuevo PIN de recepción.');
    return true;
  }
  function subirPendientes() {
    var lote = historial.filter(function (x) { return x.p; }).slice(0, LOTE);
    if (!lote.length) { return Promise.resolve(true); }
    var enviados = {};
    var cuerpo = { lineas: lote.map(function (x) { enviados[x.id] = x.t; return { id: x.id, t: x.t, v: x.v, nombre: x.n }; }) };
    return api('POST', '/api/historial', cuerpo).then(function (r) {
      if (!r.ok) { pinRechazado(r); return false; }
      (r.datos.guardados || []).forEach(function (id) {
        var x = buscar(id);
        if (x && x.t === enviados[id]) { x.p = false; }            // si se volvió a calcular mientras subía, sigue pendiente
      });
      var malos = r.datos.rechazados || [];
      if (malos.length) {                                          // p. ej. un nombre que ya no está en la lista
        historial = historial.filter(function (x) { return malos.indexOf(x.id) < 0; });
        aviso(malos.length === 1 ? 'Un cálculo no se pudo guardar en el historial.' : malos.length + ' cálculos no se pudieron guardar en el historial.', 4000);
      }
      guardarHistorial();
      return lote.length < LOTE || subirPendientes();             // si había más de un lote, sigue con el siguiente
    });
  }
  function bajar(completo) {
    var cursor = leer('cursor', 0);
    var ruta = '/api/historial' + (!completo && cursor ? '?desde=' + encodeURIComponent(cursor) : '');
    return api('GET', ruta).then(function (r) {
      if (!r.ok) { pinRechazado(r); return false; }
      var llegaron = (r.datos.lineas || []).map(function (x) { return entradaSana({ id: x.id, t: x.t, v: x.v, n: x.n }); }).filter(Boolean);
      if (completo || !cursor) {
        // la base manda: se queda lo de la base + lo que este equipo todavía no ha subido
        var pendientes = historial.filter(function (x) { return x.p; }), ids = {};
        pendientes.forEach(function (x) { ids[x.id] = true; });
        historial = pendientes.concat(llegaron.filter(function (x) { return !ids[x.id]; }));
      } else {
        llegaron.forEach(function (x) {
          var mio = buscar(x.id);
          if (!mio) { historial.push(x); }
          else if (!mio.p || x.t >= mio.t) { mio.t = x.t; mio.v = x.v; mio.i = x.i; mio.n = x.n; mio.p = false; }
        });
      }
      if (Array.isArray(r.datos.nombres) && r.datos.nombres.length) { acceso.nombres = r.datos.nombres; guardar('acceso', acceso); }
      guardar('cursor', r.datos.hasta || 0);
      ordenar(); guardarHistorial();
      return true;
    });
  }
  /** Sube lo pendiente y baja lo nuevo. «completo»: baja los 30 días enteros (al abrir). */
  function sincronizar(completo) {
    if (completo) { completoPendiente = true; }
    if (!acceso.pin) { return; }
    if (sincronizando) { otraVez = true; return; }
    sincronizando = true; otraVez = false;
    var pedirCompleto = completoPendiente; completoPendiente = false;
    subirPendientes().then(function (bien) {
      return bien === false && !acceso.pin ? false : bajar(pedirCompleto);
    }).then(function (bajo) {
      if (pedirCompleto && bajo === false) { completoPendiente = true; }   // se vuelve a intentar completo la próxima vez
    }, function () { /* nada: se reintenta solo */ }).then(function () {
      sincronizando = false;
      pintarHistorial();
      if (otraVez) { sincronizar(false); }
    });
  }
  function eventosServidor() {
    setInterval(function () { if (document.visibilityState !== 'hidden') { sincronizar(false); } }, REVISAR);
    window.addEventListener('online', function () { sincronizar(false); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { sincronizar(false); } });
  }

  /* ================================================================
   * 10) ENTRAR — la primera vez en cada equipo: el PIN de recepción y
   *     quién está calculando. Se guarda en el equipo («iva-dp-bg:acceso»).
   *     El PIN lo revisa el servidor (5 fallos → 15 minutos bloqueado).
   *     «Cambiar» (arriba del valor) abre solo la parte de los nombres.
   * ================================================================ */
  var acceso = (function () {
    var a = leer('acceso', {}) || {};
    return {
      pin: typeof a.pin === 'string' ? a.pin : '',
      nombre: typeof a.nombre === 'string' ? a.nombre : '',
      nombres: Array.isArray(a.nombres) ? a.nombres.filter(function (n) { return typeof n === 'string'; }) : []
    };
  })();
  function pintarQuien() {
    $('#quien').hidden = !acceso.pin;
    $('#quien-nombre').textContent = acceso.nombre || 'sin nombre';
  }
  function avisoPin(texto) { var p = $('#pin-aviso'); p.textContent = texto || ''; p.hidden = !texto; }
  /** Abre el diálogo en el paso «pin» o «nombres». «mensaje» sale en rojo arriba del PIN. */
  function abrirAcceso(paso, mensaje) {
    var dlg = $('#dlg-acceso');
    $('#acceso-pin').hidden = paso !== 'pin';
    $('#acceso-nombres').hidden = paso !== 'nombres';
    if (paso === 'pin') { $('#pin').value = ''; avisoPin(mensaje); }
    else { pintarNombres(); }
    // «Cancelar» solo cuando ya había nombre (es un cambio de turno, no la primera vez)
    $('#btn-nombre-cancelar').hidden = !(paso === 'nombres' && acceso.nombre);
    if (!dlg.open) { if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); } }
    setTimeout(function () {
      var foco = paso === 'pin' ? $('#pin') : ($('#lista-nombres .boton--primario') || $('#lista-nombres .boton') || $('#btn-nombre-cancelar'));
      if (foco && !foco.hidden) { foco.focus(); }
    }, 30);
  }
  function cerrarAcceso() {
    var dlg = $('#dlg-acceso');
    if (dlg.open && dlg.close) { dlg.close(); } else { dlg.removeAttribute('open'); }
    pintarQuien();
    campo.focus();
  }
  function pintarNombres() {
    var lista = acceso.nombres;
    $('#lista-nombres').innerHTML = lista.map(function (n) {
      var mio = n === acceso.nombre;
      return '<button type="button" class="boton ' + (mio ? 'boton--primario' : 'boton--secundario') + '" data-nombre="' + esc(n) + '"' +
        (mio ? ' aria-current="true"' : '') + '>' + esc(n) + '</button>';
    }).join('');
    var nota = $('#nombres-nota');
    nota.textContent = lista.length ? 'Se queda en este equipo hasta que alguien toque «Cambiar».' : 'Todavía no hay nombres de recepción configurados. Los cálculos se guardan como «sin nombre».';
    nota.hidden = false;
    if (!lista.length) {
      $('#lista-nombres').innerHTML = '<button type="button" class="boton boton--primario" data-nombre="">Seguir</button>';
    }
  }
  function eventosAcceso() {
    var dlg = $('#dlg-acceso');
    // Esc: solo cierra si ya hay PIN y nombre (la primera vez hay que entrar)
    dlg.addEventListener('cancel', function (e) {
      if (!acceso.pin || !acceso.nombre || !$('#acceso-pin').hidden) { e.preventDefault(); return; }
      e.preventDefault(); cerrarAcceso();
    });
    $('#pin').addEventListener('input', function () { this.value = cifras(this.value); avisoPin(''); });
    $('#form-pin').addEventListener('submit', function (e) {
      e.preventDefault();
      var pin = cifras($('#pin').value), boton = $('#btn-entrar');
      if (!pin) { avisoPin('Escribe el PIN.'); return; }
      boton.disabled = true; boton.textContent = 'Revisando…';
      api('POST', '/api/entrar', null, pin).then(function (r) {
        boton.disabled = false; boton.textContent = 'Entrar';
        if (r.ok) {
          acceso.pin = pin;
          if (Array.isArray(r.datos.nombres)) { acceso.nombres = r.datos.nombres; }
          if (acceso.nombre && acceso.nombres.indexOf(acceso.nombre) < 0) { acceso.nombre = ''; }
          guardar('acceso', acceso);
          if (acceso.nombre) { cerrarAcceso(); sincronizar(true); }
          else { abrirAcceso('nombres'); }
          return;
        }
        $('#pin').value = '';
        if (r.estado === 0) { avisoPin('Sin internet: no se puede revisar el PIN. Inténtalo cuando vuelva la conexión.'); }
        else if (r.estado === 401) { avisoPin('PIN incorrecto.' + (r.datos.quedan != null ? ' Te quedan ' + r.datos.quedan + (r.datos.quedan === 1 ? ' intento.' : ' intentos.') : '')); }
        else if (r.estado === 429) { avisoPin('Demasiados intentos. Espera ' + (r.datos.minutos || 15) + ' min y vuelve a intentar.'); }
        else { avisoPin(r.datos.mensaje || 'No se pudo revisar el PIN. Inténtalo otra vez.'); }
        $('#pin').focus();
      });
    });
    $('#lista-nombres').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-nombre]') : null;
      if (!b) { return; }
      var nuevo = b.getAttribute('data-nombre');
      var cambio = nuevo !== acceso.nombre;
      acceso.nombre = nuevo;
      guardar('acceso', acceso);
      if (cambio) { guardar('ultimo', null); }                    // otro recepcionista: su primer cálculo es una línea nueva
      cerrarAcceso();
      sincronizar(true);
      if (nuevo) { aviso('Calcula: ' + nuevo, 2000); }
    });
    $('#btn-nombre-cancelar').addEventListener('click', cerrarAcceso);
    $('#btn-cambiar-nombre').addEventListener('click', function () { abrirAcceso('nombres'); });
  }

  /* ================================================================
   * 11) AVISO FLOTANTE («Copiado: 270.750», «Calcula: …», etc.)
   * ================================================================ */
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
   * 12) CRÉDITO — pausa el brillo y el maletín (los dos a la vez) mientras
   *     el pie no está en pantalla, para no gastar batería. La animación es
   *     solo CSS: sin este módulo sigue funcionando, solo que sin pausa.
   * ================================================================ */
  function vigilarCredito() {
    var credito = $('.footer-dev');
    if (!credito || !('IntersectionObserver' in window)) { return; }
    new IntersectionObserver(function (entradas) {
      var seVe = entradas[entradas.length - 1].isIntersecting;
      credito.classList[seVe ? 'remove' : 'add']('footer-dev--pausa');
    }).observe(credito);
  }

  /* ================================================================
   * 13) ARRANQUE — la rueda gira completa al entrar, cada vez; después,
   *     si este equipo no ha entrado, se pide el PIN y quién calcula.
   * ================================================================ */
  function iniciar() {
    // la tarifa sale de js/iva.js (un solo lugar): «19 %» en el resultado y «19%» (junto) en el título
    Array.prototype.forEach.call(document.querySelectorAll('.tarifa'), function (el) {
      el.textContent = el.classList.contains('tarifa--junta') ? String(IVA.TARIFA).replace('.', ',') + '%' : IVA.tarifaTexto();
    });
    // a medianoche «Hoy» pasa a «Ayer» y se borra lo de hace más de 30 días
    // (solo se repinta cuando cambia el día, para no mover lo que se está mirando)
    var diaPintado = diaDe(Date.now());
    setInterval(function () {
      var hoy = diaDe(Date.now());
      if (hoy !== diaPintado) { diaPintado = hoy; pintarHistorial(); }
    }, 60000);
    campo.value = '';                               // siempre arranca limpio (el navegador a veces recuerda lo último)
    eventosCampo(); eventosBotones(); eventosHistorial(); eventosServidor(); eventosAcceso(); vigilarCredito();
    alCambiarValor();
    pintarHistorial();
    pintarQuien();
    sincronizar(true);
    girar('Preparando la calculadora…', function () {
      // si el servidor ya pidió el PIN mientras giraba («El PIN cambió»), no se abre otra vez (se borraría el aviso)
      if ((!acceso.pin || !acceso.nombre) && !$('#dlg-acceso').open) { abrirAcceso(acceso.pin ? 'nombres' : 'pin'); }
    });
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', iniciar); } else { iniciar(); }
})(window, document);
