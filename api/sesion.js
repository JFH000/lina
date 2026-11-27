// GET /api/sesion — indica si el navegador tiene una sesión de admin válida.
import { json, route } from './_lib/http.js'
import { estaAutenticado } from './_lib/auth.js'

export const GET = route(async (request) => {
  return json({ autenticado: estaAutenticado(request) })
})
