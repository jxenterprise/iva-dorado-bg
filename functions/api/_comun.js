/* =====================================================================
 *  CALCULADORA DE IVA · RECEPCIÓN · HOTEL DORADO PLAZA BOCAGRANDE
 *  functions/api/_comun.js — lo que usan todas las rutas de la API (v1.2).
 *
 *  Esta carpeta (functions/) NO se publica como archivo: Cloudflare Pages
 *  la convierte en el servidor de /api/… El navegador nunca ve este código.
 *
 *  Variables del proyecto en Cloudflare (Settings → Variables and Secrets):
 *   · PIN      (secreto)  el PIN de recepción. Se cambia allí, sin tocar código.
 *   · NOMBRES  (texto)    los nombres de recepción separados por coma.
 *   · DB       (binding)  la base D1 (calculador-iva-db o la de pruebas).
 * ===================================================================== */
import '../../sitio/js/iva.js';               // las MISMAS cuentas de la página (un solo lugar para la tarifa)

export const IVA = globalThis.LogicaIVA;

/* Reglas (zona editable) */
export const DIAS_HISTORIAL = 30;              // hoy y los 29 días anteriores (hora de Colombia); lo más viejo se borra solo
export const MAX_FALLOS = 5;                   // intentos de PIN fallidos seguidos…
export const BLOQUEO_MS = 15 * 60 * 1000;      // …y el equipo queda bloqueado 15 minutos
export const MAX_LOTE = 200;                   // cálculos por envío (los pendientes se suben en tandas)
const OFFSET = 5 * 3600 * 1000;                // Colombia: UTC−5 todo el año

/* ================================================================
 * TABLAS (se crean solas la primera vez; «IF NOT EXISTS» no borra nada)
 *  · calculos: un cálculo del historial compartido
 *     id       lo inventa el equipo al calcular: si se sube dos veces (sin internet), no se duplica
 *     t        hora del cálculo (ms, la del equipo)
 *     v        valor de la reserva (pesos)
 *     i        IVA: lo recalcula el servidor con js/iva.js (nunca se confía en el del equipo)
 *     nombre   quién calculó ('' = «sin nombre»: lo que ya había en cada equipo antes de la v1.2)
 *     cambiado hora del servidor del último cambio (los equipos bajan solo lo nuevo)
 *  · intentos: PIN fallidos por IP (5 fallos → 15 minutos bloqueado)
 * Bases: calculador-iva-db (la REAL, rama main) y calculador-iva-db-pruebas
 * (vistas previas de otras ramas). En Pages las dos se llaman «DB».
 * ================================================================ */
const ESQUEMA = [
  'CREATE TABLE IF NOT EXISTS calculos (id TEXT PRIMARY KEY, t INTEGER NOT NULL, v INTEGER NOT NULL, i INTEGER NOT NULL, nombre TEXT NOT NULL DEFAULT \'\', cambiado INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS calculos_t ON calculos (t)',
  'CREATE INDEX IF NOT EXISTS calculos_cambiado ON calculos (cambiado)',
  'CREATE TABLE IF NOT EXISTS intentos (ip TEXT PRIMARY KEY, fallos INTEGER NOT NULL, desde INTEGER NOT NULL)'
];
let tablasListas = false;
async function prepararTablas(db) {
  if (tablasListas) { return; }
  await db.batch(ESQUEMA.map((sql) => db.prepare(sql)));
  tablasListas = true;
}

/** Respuesta JSON privada (que nadie la guarde ni la indexe). */
export function json(datos, estado = 200) {
  return new Response(JSON.stringify(datos), {
    status: estado,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'Referrer-Policy': 'no-referrer'
    }
  });
}

/** Primer instante (ms) del día más viejo que se guarda: hoy y los 29 anteriores, en Colombia. */
export function inicioHistorial(ahora = Date.now()) {
  const hoyCol = new Date(ahora - OFFSET);
  const medianocheCol = Date.UTC(hoyCol.getUTCFullYear(), hoyCol.getUTCMonth(), hoyCol.getUTCDate()) + OFFSET;
  return medianocheCol - (DIAS_HISTORIAL - 1) * 86400000;
}

/** La lista de nombres de recepción (variable NOMBRES, separada por comas). */
export function nombres(env) {
  return String(env.NOMBRES || '').split(',').map((n) => n.trim()).filter(Boolean).slice(0, 60);
}

/** Compara el PIN sin dar pistas por el tiempo que tarda. */
function pinIgual(a, b) {
  a = String(a || ''); b = String(b || '');
  let dif = a.length ^ b.length;
  for (let k = 0; k < Math.max(a.length, b.length); k++) { dif |= (a.charCodeAt(k) || 0) ^ (b.charCodeAt(k) || 0); }
  return dif === 0 && b.length > 0;
}

/**
 * Revisa el PIN (cabecera «X-Pin») con el freno de intentos.
 * Devuelve null si está bien, o la Response de error que hay que mandar.
 */
export async function revisarPin(request, env) {
  if (!env.DB) { return json({ error: 'sin-base', mensaje: 'La base de datos no está conectada.' }, 503); }
  if (!env.PIN) { return json({ error: 'sin-pin', mensaje: 'Falta configurar el PIN en Cloudflare.' }, 503); }
  await prepararTablas(env.DB);
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const ahora = Date.now();
  const fila = await env.DB.prepare('SELECT fallos, desde FROM intentos WHERE ip = ?').bind(ip).first();
  const vigente = fila && ahora - fila.desde < BLOQUEO_MS;
  if (vigente && fila.fallos >= MAX_FALLOS) {
    const minutos = Math.ceil((BLOQUEO_MS - (ahora - fila.desde)) / 60000);
    return json({ error: 'bloqueado', minutos, mensaje: 'Demasiados intentos. Espera ' + minutos + ' min.' }, 429);
  }
  if (pinIgual(request.headers.get('X-Pin'), env.PIN)) {
    if (fila) { await env.DB.prepare('DELETE FROM intentos WHERE ip = ?').bind(ip).run(); }
    return null;
  }
  // PIN malo: se suma a la racha (o empieza una nueva si la anterior ya venció)
  if (vigente) { await env.DB.prepare('UPDATE intentos SET fallos = fallos + 1 WHERE ip = ?').bind(ip).run(); }
  else { await env.DB.prepare('INSERT OR REPLACE INTO intentos (ip, fallos, desde) VALUES (?, 1, ?)').bind(ip, ahora).run(); }
  const quedan = Math.max(0, MAX_FALLOS - ((vigente ? fila.fallos : 0) + 1));
  return json({ error: 'pin', quedan, mensaje: 'PIN incorrecto.' }, 401);
}
