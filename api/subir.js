// POST /api/subir — sube una foto (cuerpo binario, Content-Type de imagen). Devuelve { url }.
// El panel reduce las fotos en el navegador antes de enviarlas, así que llegan muy por debajo
// del límite de 4,5 MB por petición de las funciones de Vercel.
import { HttpError, json, route } from './_lib/http.js'
import { exigirAdmin } from './_lib/auth.js'
import { subirFoto, tipoFotoPermitido } from './_lib/store.js'

const MAX_BYTES = 4 * 1024 * 1024

export const POST = route(async (request) => {
  exigirAdmin(request)
  const tipo = (request.headers.get('content-type') || '').split(';')[0].trim()
  if (!tipoFotoPermitido(tipo)) throw new HttpError(415, 'Solo se aceptan fotos JPG, PNG, WebP o GIF')

  const buffer = Buffer.from(await request.arrayBuffer())
  if (!buffer.length) throw new HttpError(400, 'La foto llegó vacía')
  if (buffer.length > MAX_BYTES) throw new HttpError(413, 'La foto pesa más de 4 MB')

  return json({ url: await subirFoto(buffer, tipo) }, 201)
})
