// Administración de cupones (requiere sesión de admin).
//   GET    /api/cupones          lista todos
//   POST   /api/cupones          crea uno
//   PUT    /api/cupones?id=xx    actualiza (acepta cambios parciales, p. ej. solo { estado })
//   DELETE /api/cupones?id=xx    elimina el cupón y sus fotos
import { HttpError, json, leerJson, parametro, route } from './_lib/http.js'
import { exigirAdmin } from './_lib/auth.js'
import { borrarCupon, borrarFotos, guardarCupon, listarCupones, nuevoId, obtenerCupon } from './_lib/store.js'
import { exigirId, validarCampos } from './_lib/cupones.js'

async function cuponExistente(request) {
  const id = exigirId(parametro(request, 'id'))
  const cupon = await obtenerCupon(id)
  if (!cupon) throw new HttpError(404, 'Ese cupón ya no existe')
  return cupon
}

export const GET = route(async (request) => {
  exigirAdmin(request)
  return json({ cupones: await listarCupones() })
})

export const POST = route(async (request) => {
  exigirAdmin(request)
  const campos = validarCampos(await leerJson(request))
  const ahora = new Date().toISOString()
  const cupon = {
    id: nuevoId(),
    ...campos,
    creadoEn: ahora,
    actualizadoEn: ahora,
    usadoEn: campos.estado === 'usado' ? ahora : null,
  }
  await guardarCupon(cupon)
  return json({ cupon }, 201)
})

export const PUT = route(async (request) => {
  exigirAdmin(request)
  const anterior = await cuponExistente(request)
  const cambios = await leerJson(request)
  const campos = validarCampos({ ...anterior, ...cambios })
  const ahora = new Date().toISOString()

  let usadoEn = anterior.usadoEn
  if (campos.estado === 'usado' && anterior.estado !== 'usado') usadoEn = ahora
  if (campos.estado === 'disponible') usadoEn = null

  const cupon = { ...anterior, ...campos, actualizadoEn: ahora, usadoEn }
  await guardarCupon(cupon)
  await borrarFotos(anterior.fotos.filter((url) => !cupon.fotos.includes(url)))
  return json({ cupon })
})

export const DELETE = route(async (request) => {
  exigirAdmin(request)
  const cupon = await cuponExistente(request)
  await borrarCupon(cupon.id)
  await borrarFotos(cupon.fotos)
  return json({ ok: true })
})
