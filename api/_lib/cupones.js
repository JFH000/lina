import { HttpError } from './http.js'
import { esUrlDeFoto } from './store.js'

export const MAX_FOTOS = 12
const ESTADOS = ['disponible', 'usado']

export function idValido(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{6,40}$/.test(id)
}

export function exigirId(id) {
  if (!idValido(id)) throw new HttpError(400, 'Falta el id del cupón o no es válido')
  return id
}

// Valida y normaliza los campos editables de un cupón.
export function validarCampos(entrada) {
  const titulo = typeof entrada.titulo === 'string' ? entrada.titulo.trim() : ''
  if (!titulo) throw new HttpError(400, 'El cupón necesita un título')
  if (titulo.length > 120) throw new HttpError(400, 'El título puede tener como máximo 120 caracteres')

  const descripcion = typeof entrada.descripcion === 'string' ? entrada.descripcion.trim() : ''
  if (descripcion.length > 2000) throw new HttpError(400, 'La descripción puede tener como máximo 2000 caracteres')

  // Mensaje al final del cupón. Si nunca se ha definido (undefined) el cupón muestra el texto
  // por defecto; una cadena vacía significa "no mostrar nada".
  const nota = typeof entrada.nota === 'string' ? entrada.nota.trim() : undefined
  if (nota && nota.length > 200) throw new HttpError(400, 'El mensaje final puede tener como máximo 200 caracteres')

  const fotos = entrada.fotos ?? []
  if (!Array.isArray(fotos) || !fotos.every(esUrlDeFoto)) throw new HttpError(400, 'Alguna foto no es válida')
  if (fotos.length > MAX_FOTOS) throw new HttpError(400, `Un cupón puede tener como máximo ${MAX_FOTOS} fotos`)

  const estado = entrada.estado ?? 'disponible'
  if (!ESTADOS.includes(estado)) throw new HttpError(400, 'El estado debe ser "disponible" o "usado"')

  return { titulo, descripcion, nota, fotos: [...new Set(fotos)], estado }
}

// Lo que ve cualquier persona que abre el cupón.
export function vistaPublica(cupon) {
  const { id, titulo, descripcion, nota, fotos, estado, usadoEn } = cupon
  return { id, titulo, descripcion, nota, fotos, estado, usadoEn }
}
