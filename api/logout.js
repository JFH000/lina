// POST /api/logout — cierra la sesión de admin.
import { json, route } from './_lib/http.js'
import { cookieDeCierre } from './_lib/auth.js'

export const POST = route(async (request) => {
  return json({ ok: true }, 200, { 'set-cookie': cookieDeCierre(request) })
})
