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
 *   bajar el historial) · 10 Entrar (PIN y quién calcula) ·
 *   11 Imprimir y Excel (v1.3) · 12 Aviso ·
 *   13 Crédito (pausa su animación si no se ve) · 14 Arranque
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
  /*  v1.3 · BUSCAR, FILTRAR POR PERSONA Y COPIAR (solo cambian lo que se ve):
   *   · «Buscar valor o IVA»: deja las líneas cuyo valor o IVA contiene esas cifras.
   *   · Personas: «Todos» o una persona (solo salen las que tienen cálculos).
   *   · Con un filtro activo, los días que tienen resultados se abren solos.
   *   · Cada línea tiene su «Copiar» (el IVA con puntos).
   *   · Cada día tiene «Imprimir este día» y «Excel» (siempre el día COMPLETO,
   *     aunque haya un filtro): módulo 11.                                       */
  var filtro = { persona: null, buscar: '' };       // persona: null = todos · '' = «sin nombre»
  var firmaPintada = '';                            // para no repintar si nada cambió (cada 30 s llega la revisión)
  var ICONO_IMPRIMIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 14h10v6H7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  var ICONO_EXCEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function coincide(x) {
    if (filtro.persona !== null && x.n !== filtro.persona) { return false; }
    if (filtro.buscar && String(x.v).indexOf(filtro.buscar) < 0 && String(x.i).indexOf(filtro.buscar) < 0) { return false; }
    return true;
  }
  function hayFiltro() { return filtro.persona !== null || !!filtro.buscar; }
  /** Agrupa por día (la lista ya va del más nuevo al más viejo). */
  function agrupar(lista) {
    var grupos = [], porDia = {};
    lista.forEach(function (x) {
      var d = diaDe(x.t);
      if (!porDia[d]) { porDia[d] = { dia: d, lineas: [], total: 0 }; grupos.push(porDia[d]); }
      porDia[d].lineas.push(x); porDia[d].total += x.i;
    });
    return grupos;
  }
  function lineasDelDia(dia) { return historial.filter(function (x) { return diaDe(x.t) === dia; }); }
  /** Las personas con cálculos en el historial, en el orden de la lista de nombres; «sin nombre» al final. */
  function personas() {
    var hay = {}, orden = [];
    historial.forEach(function (x) { hay[x.n] = true; });
    acceso.nombres.forEach(function (n) { if (hay[n]) { orden.push(n); delete hay[n]; } });
    Object.keys(hay).sort().forEach(function (n) { if (n) { orden.push(n); } });
    if (hay['']) { orden.push(''); }
    return orden;
  }
  function pintarPersonas() {
    var lista = personas();
    if (filtro.persona !== null && lista.indexOf(filtro.persona) < 0) { filtro.persona = null; }
    var boton = function (valor, texto, activo) {
      return '<button type="button" class="boton boton--chico ' + (activo ? 'boton--primario' : 'boton--secundario') +
        '" data-persona="' + esc(valor) + '" aria-pressed="' + activo + '">' + esc(texto) + '</button>';
    };
    $('#filtro-personas').innerHTML = boton('*', 'Todos', filtro.persona === null) +
      lista.map(function (n) { return boton(n, n || 'Sin nombre', filtro.persona === n); }).join('');
  }
  function pintarHistorial(forzar) {
    podar();
    var firma = JSON.stringify(historial) + '|' + JSON.stringify(filtro) + '|' + diaDe(Date.now()) + '|' + !!acceso.pin + '|' + acceso.nombres.join();
    if (!forzar && firma === firmaPintada) { return; }
    firmaPintada = firma;
    $('#historial-herramientas').hidden = !historial.length;
    $('#historial-descargar').hidden = !historial.length;
    pintarPersonas();
    var lista = historial.filter(coincide), filtrando = hayFiltro();
    var vacio = $('#historial-vacio');
    vacio.hidden = lista.length > 0;
    vacio.textContent = historial.length ? 'Nada coincide con la búsqueda.' : 'Aún no hay cálculos.';
    var hoy = diaDe(Date.now()), ayer = diaDe(Date.now() - 86400000), sinSubir = 0;
    historial.forEach(function (x) { if (x.p) { sinSubir++; } });
    $('#lista-historial').innerHTML = agrupar(lista).map(function (g) {
      var nombre = (g.dia === hoy ? 'Hoy · ' : g.dia === ayer ? 'Ayer · ' : '') + fechaDe(g.lineas[0].t);
      var abierto = filtrando ? true : Object.prototype.hasOwnProperty.call(abiertos, g.dia) ? abiertos[g.dia] : g.dia === hoy;
      var n = g.lineas.length, todos = filtrando ? lineasDelDia(g.dia).length : n;
      var cuantos = (filtrando ? n + ' de ' + todos : n) + (todos === 1 ? ' cálculo' : ' cálculos');
      return '<details class="historial-dia" data-dia="' + esc(g.dia) + '"' + (abierto ? ' open' : '') + '>' +
        '<summary class="historial-dia__cabeza"><span class="historial-dia__texto">' +
          '<span class="historial-dia__fecha">' + esc(nombre) + '</span>' +
          '<span class="historial-dia__resumen">' + cuantos + ' · IVA total <strong>$\u00A0' + esc(puntos(g.total)) + '</strong></span>' +
        '</span><span class="historial-dia__flecha">' + FLECHA + '</span></summary>' +
        '<div class="historial-dia__acciones">' +
          '<button type="button" class="boton boton--primario boton--chico" data-imprimir="' + esc(g.dia) + '">' + ICONO_IMPRIMIR + 'Imprimir este día</button>' +
          '<button type="button" class="boton boton--secundario boton--chico" data-excel="' + esc(g.dia) + '">' + ICONO_EXCEL + 'Excel</button>' +
        '</div>' +
        '<ul class="historial">' + g.lineas.map(function (x) {
          return '<li><span class="historial__cobro">$\u00A0' + esc(puntos(x.i)) + ' <small class="historial__meta">IVA ' + esc(IVA.tarifaTexto()) + '</small></span>' +
            '<span class="historial__valor">Valor de la reserva: $\u00A0' + esc(puntos(x.v)) + '</span>' +
            '<span class="historial__meta">' + esc(horaDe(x.t)) + ' · ' + esc(x.n || 'sin nombre') +
              (x.p ? ' · <span class="historial__pendiente">sin subir</span>' : '') + '</span>' +
            '<button type="button" class="boton boton--secundario boton--chico historial__copiar" data-copiar="' + esc(puntos(x.i)) + '"' +
              ' aria-label="Copiar el IVA ' + esc(puntos(x.i)) + '">Copiar</button></li>';
        }).join('') + '</ul></details>';
    }).join('');
    var nota = 'Compartido entre los equipos de recepción: últimos ' + DIAS_HISTORIAL + ' días.';
    if (sinSubir) { nota += ' ' + sinSubir + (sinSubir === 1 ? ' cálculo sin subir' : ' cálculos sin subir') + ': se suben solos cuando haya internet.'; }
    if (!acceso.pin) { nota = 'Para ver el historial de recepción, entra con el PIN (recarga la página).'; }
    $('#historial-nota').textContent = nota;
    $('#historial-nota').hidden = false;
  }
  function eventosHistorial() {
    var lista = $('#lista-historial');
    // cuando la PERSONA abre o cierra un día (clic, toque, Enter o espacio sobre la cabecera):
    // se recuerda mientras la página esté abierta y se anima suave (solo ese día, solo esa vez).
    // No se usa el evento «toggle»: también salta al repintar, y la animación se repetiría sola.
    lista.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : null;
      if (!t) { return; }
      var b = t.closest('[data-copiar]');
      if (b) {
        var texto = b.getAttribute('data-copiar');
        copiar(texto).then(function (bien) { aviso(bien ? 'Copiado: ' + texto : 'No se pudo copiar: selecciona el número y cópialo a mano.', bien ? 2200 : 4000); });
        return;
      }
      b = t.closest('[data-imprimir]');
      if (b) { imprimirDia(b.getAttribute('data-imprimir')); return; }
      b = t.closest('[data-excel]');
      if (b) { var d = b.getAttribute('data-excel'); descargarExcel(lineasDelDia(d), 'IVA_Recepcion_Bocagrande_' + d + '.csv'); return; }
      var cabeza = t.closest('summary');
      if (!cabeza) { return; }
      var dia = cabeza.parentNode;
      abiertos[dia.getAttribute('data-dia')] = !dia.open;          // el clic todavía no lo cambió: queda al revés
      dia.classList.add('historial-dia--animar');
    });
    lista.addEventListener('animationend', function (e) {
      var dia = e.target.closest ? e.target.closest('.historial-dia') : null;
      if (dia) { dia.classList.remove('historial-dia--animar'); }
    });
    // buscar: con puntos mientras se escribe (como el valor), y se filtra por las cifras
    var buscar = $('#buscar');
    buscar.addEventListener('input', function () {
      var r = IVA.reformatear(buscar.value, buscar.selectionStart);
      buscar.value = r.texto;
      try { buscar.setSelectionRange(r.cursor, r.cursor); } catch (e) { /* nada */ }
      filtro.buscar = r.digitos === '0' ? '' : r.digitos;
      $('#btn-buscar-borrar').hidden = !buscar.value;
      pintarHistorial();
    });
    buscar.addEventListener('keydown', function (e) { if (e.key === 'Escape' && buscar.value) { e.preventDefault(); borrarBusqueda(); } });
    $('#btn-buscar-borrar').addEventListener('click', borrarBusqueda);
    $('#filtro-personas').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-persona]') : null;
      if (!b) { return; }
      var v = b.getAttribute('data-persona');
      filtro.persona = v === '*' ? null : v;
      pintarHistorial();
      var activo = $('#filtro-personas [aria-pressed="true"]');
      if (activo) { activo.focus(); }                              // el foco no se pierde al repintar los botones
    });
    $('#btn-excel-todo').addEventListener('click', function () {
      descargarExcel(historial, 'IVA_Recepcion_Bocagrande_30_dias_' + diaDe(Date.now()) + '.csv');
    });
  }
  function borrarBusqueda() {
    var b = $('#buscar');
    b.value = ''; filtro.buscar = ''; $('#btn-buscar-borrar').hidden = true;
    pintarHistorial(); b.focus();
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
    cerrarSesion('El PIN cambió. Escribe el nuevo PIN de recepción.');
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
   * 10) ENTRAR — el PIN de recepción y quién está calculando, en una
   *     PANTALLA SOLA (#entrada): mientras se ve, la calculadora y el
   *     historial (#contenido) están escondidos, así que nadie calcula sin
   *     entrar. Se guarda en el equipo («iva-dp-bg:acceso»).
   *   · El PIN lo revisa el servidor (5 fallos → 15 minutos bloqueado).
   *     Si está mal, sale la ventana «PIN incorrecto» con la X roja.
   *   · Con el PIN bueno SIEMPRE se pasa a «¿Quién está calculando?», y sin
   *     escoger un nombre no se entra. Ya no hay «Cambiar» (v1.4, JX).
   *   · SESIÓN: se cierra sola a los 5 minutos SIN USO (sin tocar, escribir
   *     ni hacer clic), o con «Salir». Entonces se borran PIN y nombre del
   *     equipo y se piden otra vez. Así nadie queda calculando con el
   *     nombre de otro. (Respuestas de JX: «5 min sin usarla», «PIN y
   *     nombre otra vez», «Salir».)
   *   ZONA EDITABLE · SESION_MS: minutos sin uso antes de cerrar la sesión.
   *   (El texto «5 minutos» de la pantalla está en index.html.)
   * ================================================================ */
  var SESION_MS = 5 * 60 * 1000;
  var acceso = (function () {
    var a = leer('acceso', {}) || {};
    var x = {
      pin: typeof a.pin === 'string' ? a.pin : '',
      nombre: typeof a.nombre === 'string' ? a.nombre : '',
      nombres: Array.isArray(a.nombres) ? a.nombres.filter(function (n) { return typeof n === 'string'; }) : [],
      uso: typeof a.uso === 'number' ? a.uso : 0        // última vez que alguien usó la web (ms)
    };
    // al abrir: si pasaron 5 minutos sin uso (o es una sesión de antes de la v1.4), se pide todo otra vez
    if (x.pin && !(Date.now() - x.uso < SESION_MS)) { x.pin = ''; x.nombre = ''; }
    return x;
  })();
  function pintarQuien() {
    $('#quien').hidden = !acceso.pin;
    $('#quien-nombre').textContent = acceso.nombre || 'sin nombre';
  }
  function avisoPin(texto) { var p = $('#pin-aviso'); p.textContent = texto || ''; p.hidden = !texto; }
  function mensajeAcceso(texto) { var p = $('#acceso-mensaje'); p.textContent = texto || ''; p.hidden = !texto; }
  /** ¿Se está viendo la pantalla «Entrar»? */
  function entrando() { return !$('#entrada').hidden; }
  /** Muestra la pantalla «Entrar» en el paso «pin» o «nombres». «mensaje» sale arriba del PIN.
   *  «sinFoco»: al abrir la página, el foco se pone cuando termina la rueda. */
  function abrirAcceso(paso, mensaje, sinFoco) {
    $('#entrada-titulo').textContent = paso === 'pin' ? 'Entrar' : 'Quién calcula';
    $('#acceso-pin').hidden = paso !== 'pin';
    $('#acceso-nombres').hidden = paso !== 'nombres';
    if (paso === 'pin') { $('#pin').value = ''; avisoPin(''); mensajeAcceso(mensaje); }
    else { pintarNombres(); }
    $('#contenido').hidden = true;
    $('#entrada').hidden = false;
    window.scrollTo(0, 0);
    if (!sinFoco) { setTimeout(enfocarAcceso, 30); }
  }
  function enfocarAcceso() {
    if (!entrando() || $('#dlg-pin-malo').open) { return; }
    var foco = !$('#acceso-pin').hidden ? $('#pin') : ($('#lista-nombres .boton') || null);
    if (foco) { foco.focus(); }
  }
  function cerrarAcceso() {
    $('#entrada').hidden = true;
    $('#contenido').hidden = false;
    pintarQuien();
    pintarHistorial(true);
    window.scrollTo(0, 0);
    campo.focus();
  }
  /** Cierra la sesión: borra PIN y nombre del equipo, limpia el valor y vuelve a «Entrar».
   *  Lo que estaba «sin subir» se queda guardado y se sube en la próxima sesión. */
  function cerrarSesion(mensaje) {
    acceso.pin = ''; acceso.nombre = ''; acceso.uso = 0;
    guardar('acceso', acceso);
    guardar('ultimo', null);                                       // el próximo cálculo es una línea nueva
    campo.value = ''; alCambiarValor();
    var dlg = $('#dlg-pin-malo'); if (dlg.open && dlg.close) { dlg.close(); }
    abrirAcceso('pin', mensaje);
  }
  /** Marca que alguien está usando la web (se guarda como mucho cada 10 s). */
  function usar() {
    if (!acceso.pin) { return; }
    var ahora = Date.now();
    if (ahora - acceso.uso > 10000) { acceso.uso = ahora; guardar('acceso', acceso); }
  }
  function revisarSesion() {
    if (!acceso.pin) { return; }
    var otra = leer('acceso', {}) || {};                         // otra pestaña pudo usarla o cerrarla
    if (typeof otra.uso === 'number' && otra.uso > acceso.uso) { acceso.uso = otra.uso; }
    if (!otra.pin && !entrando()) { cerrarSesion('Se cerró la sesión. Escribe el PIN para entrar otra vez.'); return; }
    if (Date.now() - acceso.uso >= SESION_MS) {
      cerrarSesion('La sesión se cerró sola: pasaron 5 minutos sin uso. Escribe el PIN para entrar otra vez.');
    }
  }
  function pintarNombres() {
    var lista = acceso.nombres;
    $('#lista-nombres').innerHTML = lista.map(function (n) {
      return '<button type="button" class="boton boton--secundario" data-nombre="' + esc(n) + '">' + esc(n) + '</button>';
    }).join('');
    var nota = $('#nombres-nota');
    nota.textContent = lista.length ? 'Escoge tu nombre para entrar. Cada cálculo queda con tu nombre.' : 'Todavía no hay nombres de recepción configurados. Los cálculos se guardan como «sin nombre».';
    nota.hidden = false;
    if (!lista.length) {
      $('#lista-nombres').innerHTML = '<button type="button" class="boton boton--primario" data-nombre="">Seguir</button>';
    }
  }
  /** Ventana «PIN incorrecto» (X roja que da una vuelta). */
  function pinMalo(titulo, texto) {
    var dlg = $('#dlg-pin-malo');
    $('#pin-malo-titulo').textContent = titulo;
    $('#pin-malo-texto').textContent = texto;
    if (dlg.open) { return; }
    if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
    $('#btn-pin-otra-vez').focus();
  }
  function eventosAcceso() {
    var dlg = $('#dlg-pin-malo');
    $('#btn-pin-otra-vez').addEventListener('click', function () { if (dlg.close) { dlg.close(); } else { dlg.removeAttribute('open'); } });
    dlg.addEventListener('close', function () { $('#pin').value = ''; $('#pin').focus(); });
    $('#pin').addEventListener('input', function () { this.value = cifras(this.value); avisoPin(''); });
    $('#form-pin').addEventListener('submit', function (e) {
      e.preventDefault();
      var pin = cifras($('#pin').value), boton = $('#btn-entrar');
      if (!pin) { avisoPin('Escribe el PIN.'); return; }
      boton.disabled = true; boton.textContent = 'Revisando…';
      api('POST', '/api/entrar', null, pin).then(function (r) {
        boton.disabled = false; boton.textContent = 'Entrar';
        if (r.ok) {
          acceso.pin = pin; acceso.nombre = ''; acceso.uso = Date.now();
          if (Array.isArray(r.datos.nombres)) { acceso.nombres = r.datos.nombres; }
          guardar('acceso', acceso);
          mensajeAcceso('');
          abrirAcceso('nombres');                                // siempre: hay que decir quién es
          return;
        }
        $('#pin').value = '';
        if (r.estado === 401) {
          var q = r.datos.quedan;
          pinMalo('PIN incorrecto', q != null ? 'Te ' + (q === 1 ? 'queda 1 intento.' : 'quedan ' + q + ' intentos.') : 'Revisa el PIN y vuelve a intentar.');
        }
        else if (r.estado === 429) { pinMalo('Demasiados intentos', 'Espera ' + (r.datos.minutos || 15) + ' minutos y vuelve a intentar.'); }
        else if (r.estado === 0) { avisoPin('Sin internet: no se puede revisar el PIN. Inténtalo cuando vuelva la conexión.'); $('#pin').focus(); }
        else { avisoPin(r.datos.mensaje || 'No se pudo revisar el PIN. Inténtalo otra vez.'); $('#pin').focus(); }
      });
    });
    $('#lista-nombres').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-nombre]') : null;
      if (!b || !acceso.pin) { return; }
      var nuevo = b.getAttribute('data-nombre');
      acceso.nombre = nuevo; acceso.uso = Date.now();
      guardar('acceso', acceso);
      guardar('ultimo', null);                                     // cada sesión empieza con una línea nueva
      cerrarAcceso();
      sincronizar(true);
      if (nuevo) { aviso('Calcula: ' + nuevo, 2000); }
    });
    $('#btn-salir').addEventListener('click', function () { cerrarSesion(''); aviso('Sesión cerrada', 2000); });
    // cualquier uso de la página cuenta (toques, teclas, rueda del mouse)
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) {
      document.addEventListener(ev, usar, { passive: true, capture: true });
    });
    setInterval(revisarSesion, 10000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { revisarSesion(); } });
  }

  /* ================================================================
   * 11) IMPRIMIR Y EXCEL (v1.3, respuestas de JX)
   *   · «Imprimir este día»: llena la hoja #hoja y abre la impresora (o
   *     «Guardar como PDF»). La hoja lleva el logo, el día, un resumen,
   *     los cálculos SEPARADOS POR TURNO con su subtotal, el total por
   *     recepcionista, líneas de firma y la hora de impresión.
   *     Se imprime siempre el día completo, aunque haya un filtro.
   *   · «Excel»: baja un archivo .csv (separado con «;», como lo abre Excel
   *     en español) con el día o con los 30 días.
   *   ZONA EDITABLE · TURNOS (JX: mañana 6 a. m.–2 p. m., tarde 2 p. m.–10 p. m.,
   *   noche 10 p. m.–6 a. m.). Como la hoja es de UN día de calendario, la
   *   noche sale partida: la madrugada (12–6 a. m.) arriba, porque empezó el
   *   día anterior, y de 10 p. m. a 12 al final.
   * ================================================================ */
  var BLOQUES_TURNO = [
    { turno: 'Noche', desde: 0, hasta: 6, horas: '12:00 a. m. – 6:00 a. m.', nota: 'Madrugada: este turno empezó el día anterior a las 10:00 p. m.', soloSiHay: true },
    { turno: 'Mañana', desde: 6, hasta: 14, horas: '6:00 a. m. – 2:00 p. m.' },
    { turno: 'Tarde', desde: 14, hasta: 22, horas: '2:00 p. m. – 10:00 p. m.' },
    { turno: 'Noche', desde: 22, hasta: 24, horas: '10:00 p. m. – 12:00 a. m.', nota: 'Este turno sigue en la madrugada del día siguiente.' }
  ];
  function horaColombia(ms) { return new Date(ms - OFFSET).getUTCHours(); }
  function turnoDe(ms) {
    var h = horaColombia(ms);
    for (var k = 0; k < BLOQUES_TURNO.length; k++) { if (h >= BLOQUES_TURNO[k].desde && h < BLOQUES_TURNO[k].hasta) { return BLOQUES_TURNO[k].turno; } }
    return '';
  }
  function suma(lista, campo) { var s = 0; lista.forEach(function (x) { s += x[campo]; }); return s; }
  function pesos(n) { return '$\u00A0' + puntos(n); }
  function version() { var v = $('.version'); return v ? v.textContent.trim() : ''; }

  function imprimirDia(dia) {
    var lineas = lineasDelDia(dia).sort(function (a, b) { return a.t - b.t; });   // en papel, de la más temprana a la más tarde
    if (!lineas.length) { return; }
    var tasa = esc(IVA.tarifaTexto()), ahora = Date.now();
    var fila = function (x) {
      return '<tr><td>' + esc(horaDe(x.t)) + '</td><td>' + esc(x.n || 'Sin nombre') + (x.p ? ' <em>(sin subir)</em>' : '') + '</td>' +
        '<td class="num">' + pesos(x.v) + '</td><td class="num">' + pesos(x.i) + '</td></tr>';
    };
    var turnos = BLOQUES_TURNO.map(function (b) {
      var de = lineas.filter(function (x) { var h = horaColombia(x.t); return h >= b.desde && h < b.hasta; });
      if (!de.length && b.soloSiHay) { return ''; }
      return '<section class="hoja__turno"><h2 class="hoja__subtitulo">Turno ' + esc(b.turno.toLowerCase()) + ' <span>' + esc(b.horas) + '</span></h2>' +
        (b.nota ? '<p class="hoja__aclaracion">' + esc(b.nota) + '</p>' : '') +
        (de.length
          ? '<table class="hoja__tabla"><thead><tr><th>Hora</th><th>Recepcionista</th><th class="num">Valor de la reserva</th><th class="num">IVA ' + tasa + '</th></tr></thead>' +
            '<tbody>' + de.map(fila).join('') + '</tbody>' +
            '<tfoot><tr><td colspan="2">' + de.length + (de.length === 1 ? ' cálculo' : ' cálculos') + '</td><td class="num">' + pesos(suma(de, 'v')) + '</td><td class="num">' + pesos(suma(de, 'i')) + '</td></tr></tfoot></table>'
          : '<p class="hoja__vacio">Sin cálculos en este turno.</p>') +
        '</section>';
    }).join('');
    // total por recepcionista (en el orden de la lista de nombres)
    var porPersona = {}, orden = [];
    lineas.forEach(function (x) {
      if (!porPersona[x.n]) { porPersona[x.n] = []; orden.push(x.n); }
      porPersona[x.n].push(x);
    });
    orden.sort(function (a, b) {
      var ia = acceso.nombres.indexOf(a), ib = acceso.nombres.indexOf(b);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b));
    });
    var personasHtml = '<section class="hoja__turno hoja__junto"><h2 class="hoja__subtitulo">Total por recepcionista</h2>' +
      '<table class="hoja__tabla"><thead><tr><th>Recepcionista</th><th class="num">Cálculos</th><th class="num">Valor de las reservas</th><th class="num">IVA ' + tasa + '</th></tr></thead><tbody>' +
      orden.map(function (n) {
        var de = porPersona[n];
        return '<tr><td>' + esc(n || 'Sin nombre') + '</td><td class="num">' + de.length + '</td><td class="num">' + pesos(suma(de, 'v')) + '</td><td class="num">' + pesos(suma(de, 'i')) + '</td></tr>';
      }).join('') +
      '</tbody><tfoot><tr><td>Total del día</td><td class="num">' + lineas.length + '</td><td class="num">' + pesos(suma(lineas, 'v')) + '</td><td class="num">' + pesos(suma(lineas, 'i')) + '</td></tr></tfoot></table></section>';
    var pendientes = lineas.filter(function (x) { return x.p; }).length;
    $('#hoja').innerHTML =
      '<header class="hoja__cabeza">' +
        '<img class="hoja__logo" src="img/logo-dorado-plaza-recepcion-bocagrande.webp" width="1200" height="878" alt="">' +
        '<div class="hoja__titulos"><p class="hoja__titulo">Historial de IVA del ' + tasa + '</p>' +
        '<p class="hoja__sub">Recepción · Hotel Dorado Plaza Bocagrande</p>' +
        '<p class="hoja__dia">' + esc(fechaDe(lineas[0].t)) + '</p></div>' +
      '</header>' +
      '<div class="hoja__resumen">' +
        '<div><span>Cálculos</span><strong>' + lineas.length + '</strong></div>' +
        '<div><span>Valor de las reservas</span><strong>' + pesos(suma(lineas, 'v')) + '</strong></div>' +
        '<div><span>IVA total</span><strong>' + pesos(suma(lineas, 'i')) + '</strong></div>' +
      '</div>' +
      turnos + personasHtml +
      '<div class="hoja__firmas"><div><span></span>Entregado por</div><div><span></span>Recibido / revisado por</div></div>' +
      '<footer class="hoja__pie">Impreso el ' + esc(fechaDe(ahora).toLowerCase()) + ', ' + esc(horaDe(ahora)) +
        (acceso.nombre ? ' por ' + esc(acceso.nombre) : '') + ' · Calculadora de IVA ' + esc(version()) +
        (pendientes ? ' · ' + pendientes + (pendientes === 1 ? ' cálculo sin subir' : ' cálculos sin subir') + ' a la base al imprimir' : '') + '</footer>';
    // el nombre del PDF (si se escoge «Guardar como PDF»): descriptivo y con guion bajo
    var tituloAntes = document.title;
    document.title = 'IVA_Recepcion_Bocagrande_' + dia;
    var listo = false;
    var abrir = function () { if (listo) { return; } listo = true; window.print(); };
    var alTerminar = function () {
      window.removeEventListener('afterprint', alTerminar);
      document.title = tituloAntes;
      $('#hoja').innerHTML = '';
    };
    window.addEventListener('afterprint', alTerminar);
    var logo = $('#hoja .hoja__logo');
    if (logo.complete) { setTimeout(abrir, 50); } else { logo.onload = logo.onerror = abrir; setTimeout(abrir, 1500); }
  }

  /** Baja las líneas como .csv para Excel (UTF-8 con BOM y «;», como lo espera Excel en español). */
  function descargarExcel(lineas, archivo) {
    if (!lineas.length) { return; }
    var celda = function (v) { v = String(v); return /[;"\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var filas = [['Fecha', 'Hora', 'Turno', 'Recepcionista', 'Valor de la reserva', 'IVA ' + IVA.tarifaTexto().replace('\u00A0', ' '), 'Estado']];
    lineas.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (x) {
      filas.push([diaDe(x.t), horaDe(x.t), turnoDe(x.t), x.n || 'Sin nombre', x.v, x.i, x.p ? 'sin subir' : 'guardado']);
    });
    var texto = '\uFEFF' + filas.map(function (f) { return f.map(celda).join(';'); }).join('\r\n') + '\r\n';
    var blob = new Blob([texto], { type: 'text/csv;charset=utf-8' });
    if (window.navigator.msSaveOrOpenBlob) { window.navigator.msSaveOrOpenBlob(blob, archivo); return; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = archivo; a.hidden = true;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    aviso('Descargado: ' + archivo, 2600);
  }

  /* ================================================================
   * 12) AVISO FLOTANTE («Copiado: 270.750», «Calcula: …», etc.)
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
   * 13) CRÉDITO — pausa el brillo y el maletín (los dos a la vez) mientras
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
   * 14) ARRANQUE — la rueda gira completa al entrar, cada vez; después,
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
    // si este equipo no ha entrado, desde el principio se ve solo «Entrar» (detrás de la rueda)
    if (!acceso.pin || !acceso.nombre) { abrirAcceso(acceso.pin ? 'nombres' : 'pin', '', true); }
    else { acceso.uso = Date.now(); guardar('acceso', acceso); }
    girar('Preparando la calculadora…', enfocarAcceso);
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', iniciar); } else { iniciar(); }
})(window, document);
