/* =====================================================================
 *  POST /api/entrar — revisa el PIN de recepción (cabecera «X-Pin») y
 *  devuelve la lista de nombres para escoger quién calcula en este equipo.
 *  Respuestas: 200 { nombres } · 401 PIN malo { quedan } · 429 bloqueado { minutos }
 * ===================================================================== */
import { json, nombres, revisarPin } from './_comun.js';

export async function onRequestPost({ request, env }) {
  const error = await revisarPin(request, env);
  if (error) { return error; }
  return json({ nombres: nombres(env) });
}
