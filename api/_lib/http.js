export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...headers,
    },
  })
}

// Envuelve un handler para que cualquier error se convierta en una respuesta JSON.
export function route(handler) {
  return async (request) => {
    try {
      return await handler(request)
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message }, err.status)
      console.error(err)
      return json({ error: 'Error interno del servidor. Revisa los logs de la función.' }, 500)
    }
  }
}

export async function leerJson(request) {
  try {
    return await request.json()
  } catch {
    throw new HttpError(400, 'El cuerpo de la petición no es JSON válido')
  }
}

export function parametro(request, nombre) {
  return new URL(request.url).searchParams.get(nombre)
}
