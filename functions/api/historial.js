/* =====================================================================
 *  /api/historial — el historial COMPARTIDO de todos los equipos (v1.2).
 *  Todas las llamadas llevan el PIN en la cabecera «X-Pin».
 *
 *  GET  /api/historial            → los últimos 30 días completos
 *  GET  /api/historial?desde=MS   → solo lo que cambió desde MS (hora del
 *                                   servidor): así cada equipo, al revisar
 *                                   cada 30 s, lee poquitas filas
 *       Respuesta: { lineas: [{ id, t, v, i, n }], hasta, inicio, nombres }
 *
 *  POST /api/historial  { lineas: [{ id, t, v, nombre }] }
 *       Guarda (o actualiza la hora de) cada cálculo. El IVA lo vuelve a
 *       sacar el servidor con js/iva.js. Lo de más de 30 días se borra solo.
 *       Respuesta: { guardados: [id…], rechazados: [id…], hasta }
 * ===================================================================== */
import { IVA, MAX_LOTE, inicioHistorial, json, nombres, revisarPin } from './_comun.js';

const MAX_FILAS = 5000;                            // tope de seguridad por consulta
const ID_VALIDO = /^[A-Za-z0-9_-]{8,64}$/;
const VALOR_MAX = Math.pow(10, IVA.MAX_DIGITOS) - 1;

function fila(r) { return { id: r.id, t: r.t, v: r.v, i: r.i, n: r.nombre }; }

export async function onRequestGet({ request, env }) {
  const error = await revisarPin(request, env);
  if (error) { return error; }
  const ahora = Date.now();
  const inicio = inicioHistorial(ahora);
  const desde = Number(new URL(request.url).searchParams.get('desde'));
  const consulta = desde > 0
    ? env.DB.prepare('SELECT id, t, v, i, nombre FROM calculos WHERE cambiado >= ? AND t >= ? ORDER BY t DESC LIMIT ?').bind(desde, inicio, MAX_FILAS)
    : env.DB.prepare('SELECT id, t, v, i, nombre FROM calculos WHERE t >= ? ORDER BY t DESC LIMIT ?').bind(inicio, MAX_FILAS);
  const { results } = await consulta.all();
  // «hasta»: la próxima vez se pide desde aquí (con 2 s de margen; las repetidas las filtra la página por id)
  return json({ lineas: results.map(fila), hasta: ahora - 2000, inicio, nombres: nombres(env) });
}

export async function onRequestPost({ request, env }) {
  const error = await revisarPin(request, env);
  if (error) { return error; }
  let cuerpo;
  try { cuerpo = await request.json(); } catch (e) { return json({ error: 'json', mensaje: 'Datos mal enviados.' }, 400); }
  const lineas = Array.isArray(cuerpo && cuerpo.lineas) ? cuerpo.lineas.slice(0, MAX_LOTE) : [];
  const ahora = Date.now();
  const inicio = inicioHistorial(ahora);
  const validos = new Set(nombres(env));
  const guardados = [], rechazados = [], sentencias = [];
  for (const x of lineas) {
    const id = String(x && x.id || '');
    const t = Math.floor(Number(x && x.t));
    const v = Math.floor(Number(x && x.v));
    const nombre = String(x && x.nombre || '').trim();
    const bien = ID_VALIDO.test(id) &&
      t >= inicio && t <= ahora + 10 * 60000 &&                  // ni de hace más de 30 días ni del futuro (10 min de margen por relojes)
      v > 0 && v <= VALOR_MAX &&
      (nombre === '' || validos.has(nombre));                    // '' = «sin nombre» (lo que ya había en cada equipo)
    if (!bien) {
      // lo que ya es viejo no se rechaza como error: simplemente ya no se guarda
      (ID_VALIDO.test(id) && t > 0 && t < inicio ? guardados : rechazados).push(id);
      continue;
    }
    const iva = IVA.calcular(v).iva;
    // si el mismo id ya existe (se calculó otra vez el mismo valor seguido), solo se actualiza la hora
    sentencias.push(env.DB.prepare(
      'INSERT INTO calculos (id, t, v, i, nombre, cambiado) VALUES (?, ?, ?, ?, ?, ?) ' +
      'ON CONFLICT(id) DO UPDATE SET t = excluded.t, v = excluded.v, i = excluded.i, nombre = excluded.nombre, cambiado = excluded.cambiado ' +
      'WHERE excluded.t > calculos.t'
    ).bind(id, t, v, iva, nombre, ahora));
    guardados.push(id);
  }
  if (sentencias.length) {
    sentencias.push(env.DB.prepare('DELETE FROM calculos WHERE t < ?').bind(inicio));   // 30 días: lo más viejo se borra solo
    await env.DB.batch(sentencias);
  }
  return json({ guardados, rechazados, hasta: ahora });
}
