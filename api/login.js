// POST /api/login { password } — abre la sesión de admin con una cookie firmada.
import { HttpError, json, leerJson, route } from './_lib/http.js'
import { cookieDeSesion, passwordCorrecta } from './_lib/auth.js'
import { borrarContador, leerContador, sumarContador } from './_lib/store.js'

const MAX_FALLOS = 10
const BLOQUEO_SEGUNDOS = 15 * 60

export const POST = route(async (request) => {
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local'
  const clave = `login-fallos:${ip}`

  if ((await leerContador(clave)) >= MAX_FALLOS) {
    throw new HttpError(429, 'Demasiados intentos fallidos. Espera 15 minutos y vuelve a intentarlo.')
  }

  const { password } = await leerJson(request)
  if (!passwordCorrecta(password)) {
    await sumarContador(clave, BLOQUEO_SEGUNDOS)
    throw new HttpError(401, 'La contraseña no es correcta')
  }

  await borrarContador(clave)
  return json({ ok: true }, 200, { 'set-cookie': cookieDeSesion(request) })
})
