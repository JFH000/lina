// GET /api/cupon?id=xx — público: lo que se muestra en /cupons?id=xx
import { HttpError, json, parametro, route } from './_lib/http.js'
import { obtenerCupon } from './_lib/store.js'
import { exigirId, vistaPublica } from './_lib/cupones.js'

export const GET = route(async (request) => {
  const id = exigirId(parametro(request, 'id'))
  const cupon = await obtenerCupon(id)
  if (!cupon) throw new HttpError(404, 'Este cupón no existe')
  return json(vistaPublica(cupon))
})
