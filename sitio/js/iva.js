/* =====================================================================
 *  CALCULADORA DE IVA · RECEPCIÓN · HOTEL DORADO PLAZA BOCAGRANDE
 *  iva.js — LAS CUENTAS. Solo matemática y formato, nada de pantalla
 *  (así se puede probar sola, también en Node).
 *
 *  Qué hace:
 *   · leer()       lo que se escribe o se pega → pesos enteros
 *   · conPuntos()  1252600 → «1.252.600»
 *   · reformatear() pone los puntos MIENTRAS se escribe sin mover el cursor
 *   · calcular()   el IVA y lo que hay que cobrar en cada caso
 *
 *  Reglas (pedidas por JX):
 *   · IVA = valor × 19 %.
 *   · Si el IVA trae centavos, se REDONDEA HACIA ARRIBA al siguiente peso
 *     (237.994,19 → 237.995): así nunca se cobra de menos.
 *   · Las cuentas se hacen con números ENTEROS (en «diezmilésimas»), no con
 *     decimales de calculadora: 1.425.000 × 19 % da 270.750 exacto, siempre.
 *   · Extranjero no residente → IVA 0 (exento).
 *
 *  Lo usa: js/app.js → window.LogicaIVA
 * ===================================================================== */
(function (raiz) {
  'use strict';

  /* ================================================================
   * 1) TARIFA Y LÍMITES  (zona editable)
   *    Si la ley cambia la tarifa, se cambia SOLO aquí (y se avisa en
   *    CLAUDE.md). Admite hasta dos decimales (ej. 19 o 16.5).
   * ================================================================ */
  var TARIFA = 19;            // % de IVA para el alojamiento (Colombia, nov-2026)
  var MAX_DIGITOS = 12;       // hasta 999.999.999.999 pesos (las cuentas siguen siendo exactas)

  var TARIFA_BP = Math.round(TARIFA * 100);     // 19 % = 1900 «puntos básicos» (centésimas de %)

  /* ================================================================
   * 2) FORMATO
   * ================================================================ */
  /** «1252600» o 1252600 → «1.252.600» (punto de miles, como se escribe en Colombia). */
  function conPuntos(n) {
    var s = String(n == null ? '' : n).replace(/\D/g, '');
    if (!s) { return ''; }
    s = s.replace(/^0+(?=\d)/, '');
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  /** 19 → «19 %», 16.5 → «16,5 %» (con espacio que no se parte: el % nunca queda solo en otro renglón). */
  function tarifaTexto() {
    return String(TARIFA).replace('.', ',') + '\u00A0%';
  }

  /* ================================================================
   * 3) LEER lo que se escribe o se pega
   *    · el punto es separador de miles (1.252.600)
   *    · una coma o un punto seguidos de 1 o 2 cifras AL FINAL son centavos
   *      (1.252.600,50 · 1252600.5): esos centavos NO se usan y se avisa
   *    · todo lo demás que no sea número se ignora ($, espacios, COP…)
   * ================================================================ */
  function leer(texto) {
    var s = String(texto == null ? '' : texto).trim();
    var centavos = '';
    var m = /[.,](\d{1,2})\s*$/.exec(s);
    if (m && /\d[.,]\d{1,2}\s*$/.test(s)) { centavos = m[1]; s = s.slice(0, m.index); }
    var digitos = s.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    var recortado = false;
    if (digitos.length > MAX_DIGITOS) { digitos = digitos.slice(0, MAX_DIGITOS); recortado = true; }
    return { digitos: digitos, pesos: digitos ? Number(digitos) : null, centavos: centavos, recortado: recortado };
  }

  /* ================================================================
   * 4) PONER LOS PUNTOS MIENTRAS SE ESCRIBE
   *    Recibe lo que quedó en el campo y dónde estaba el cursor; devuelve
   *    el texto con puntos y la nueva posición del cursor (después del
   *    mismo número de cifras que tenía a su izquierda).
   * ================================================================ */
  function reformatear(crudo, cursor) {
    crudo = String(crudo == null ? '' : crudo);
    if (cursor == null || cursor > crudo.length) { cursor = crudo.length; }
    var antes = crudo.slice(0, cursor).replace(/\D/g, '').length;
    var digitos = crudo.replace(/\D/g, '');
    var ceros = digitos.length - digitos.replace(/^0+/, '').length;
    if (ceros) {
      if (ceros < digitos.length) { digitos = digitos.slice(ceros); antes = Math.max(0, antes - ceros); }
      else { digitos = '0'; antes = Math.min(antes, 1); }          // solo ceros: queda «0»
    }
    var recortado = false;
    if (digitos.length > MAX_DIGITOS) { digitos = digitos.slice(0, MAX_DIGITOS); antes = Math.min(antes, MAX_DIGITOS); recortado = true; }
    var texto = conPuntos(digitos);
    var pos = 0;
    if (antes > 0) {
      for (var i = 0, vistos = 0; i < texto.length; i++) {
        if (texto.charAt(i) !== '.') { vistos++; }
        if (vistos === antes) { pos = i + 1; break; }
      }
    }
    return { texto: texto, cursor: pos, digitos: digitos, recortado: recortado };
  }

  /* ================================================================
   * 5) CALCULAR
   *    valor: pesos enteros (≥ 0)
   *    modo: 'iva' (la reserva ya está pagada: se cobra solo el IVA)
   *          'alojamiento' (paga el alojamiento aquí, tipo Booking: alojamiento + IVA)
   *    huesped: 'colombiano' (también extranjero residente) | 'extranjero' (no residente: exento)
   * ================================================================ */
  function calcular(valor, modo, huesped) {
    valor = Math.max(0, Math.floor(Number(valor) || 0));
    var exento = huesped === 'extranjero';
    var n = valor * TARIFA_BP;                       // IVA × 10.000 (entero exacto)
    var ivaPesos = Math.floor(n / 10000);            // parte entera del IVA
    var resto = n % 10000;                           // lo que sobra, en diezmilésimas de peso
    var ivaRedondeado = resto ? ivaPesos + 1 : ivaPesos;   // centavos → siguiente peso
    var iva = exento ? 0 : ivaRedondeado;
    var cobrar = modo === 'alojamiento' ? valor + iva : iva;
    return {
      valor: valor, modo: modo === 'alojamiento' ? 'alojamiento' : 'iva', huesped: exento ? 'extranjero' : 'colombiano',
      tarifa: TARIFA, exento: exento,
      iva: iva,                                       // lo que se cobra de IVA (ya redondeado)
      ivaCalculado: ivaRedondeado,                    // el IVA que tendría un colombiano (para mostrar en el exento)
      exacto: { pesos: ivaPesos, centavos: Math.floor(resto / 100), resto: resto },
      redondeado: !!resto,                            // true si el IVA traía centavos y se subió al siguiente peso
      cobrar: cobrar                                  // lo que hay que cobrarle al huésped
    };
  }
  /** «237.994,19» (el IVA exacto, con centavos). */
  function textoExacto(r) {
    var c = String(r.exacto.centavos);
    return conPuntos(r.exacto.pesos) + ',' + (c.length < 2 ? '0' + c : c) + (r.exacto.resto % 100 ? '…' : '');
  }

  var API = {
    TARIFA: TARIFA, MAX_DIGITOS: MAX_DIGITOS,
    conPuntos: conPuntos, tarifaTexto: tarifaTexto, leer: leer, reformatear: reformatear,
    calcular: calcular, textoExacto: textoExacto
  };
  raiz.LogicaIVA = API;
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
})(typeof window !== 'undefined' ? window : globalThis);
