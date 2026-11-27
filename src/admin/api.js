export class ErrorApi extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

async function pedir(ruta, { json, ...opciones } = {}) {
  const headers = { ...opciones.headers }
  if (json !== undefined) {
    headers['content-type'] = 'application/json'
    opciones.body = JSON.stringify(json)
  }

  let res
  try {
    res = await fetch(ruta, { credentials: 'same-origin', ...opciones, headers })
  } catch {
    throw new ErrorApi(0, 'No hay conexión con el servidor. Revisa tu internet y vuelve a intentarlo.')
  }

  const datos = await res.json().catch(() => ({}))
  if (!res.ok) throw new ErrorApi(res.status, datos.error || `El servidor respondió con un error (${res.status})`)
  return datos
}

const conId = (id) => `/api/cupones?id=${encodeURIComponent(id)}`

export const api = {
  sesion: () => pedir('/api/sesion'),
  entrar: (password) => pedir('/api/login', { method: 'POST', json: { password } }),
  salir: () => pedir('/api/logout', { method: 'POST' }),
  listar: () => pedir('/api/cupones'),
  crear: (datos) => pedir('/api/cupones', { method: 'POST', json: datos }),
  actualizar: (id, cambios) => pedir(conId(id), { method: 'PUT', json: cambios }),
  eliminar: (id) => pedir(conId(id), { method: 'DELETE' }),
  subirFoto: (blob) => pedir('/api/subir', { method: 'POST', body: blob, headers: { 'content-type': blob.type } }),
}

export function urlDelCupon(id) {
  return `${location.origin}/cupons?id=${encodeURIComponent(id)}`
}
