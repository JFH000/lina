// Plugin de Vite solo para `npm run dev`: ejecuta las funciones de /api igual que Vercel
// y sirve las fotos guardadas localmente en .data/uploads/.
// En producción no hace nada: Vercel ejecuta /api por su cuenta.
import fs from 'node:fs'
import path from 'node:path'
import { loadEnv } from 'vite'

const TIPOS = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' }

async function leerCuerpo(req) {
  const partes = []
  for await (const parte of req) partes.push(parte)
  return Buffer.concat(partes)
}

function cabeceras(req) {
  const h = new Headers()
  for (const [nombre, valor] of Object.entries(req.headers)) {
    if (nombre.startsWith(':') || valor === undefined) continue
    h.set(nombre, Array.isArray(valor) ? valor.join(', ') : valor)
  }
  return h
}

function responderJson(res, status, datos) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(datos))
}

export default function apiLocal() {
  let root = process.cwd()

  return {
    name: 'cupones-api-local',
    apply: 'serve',

    config(_, { mode }) {
      // Carga .env / .env.local en process.env sin pisar variables que ya existan.
      const env = loadEnv(mode, process.cwd(), '')
      for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v
    },

    configResolved(config) {
      root = config.root
    },

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)

        if (url.pathname.startsWith('/__uploads/')) {
          const nombre = path.basename(url.pathname)
          const archivo = path.join(root, '.data', 'uploads', nombre)
          if (!fs.existsSync(archivo)) return responderJson(res, 404, { error: 'Foto no encontrada' })
          res.setHeader('content-type', TIPOS[path.extname(nombre)] || 'application/octet-stream')
          return fs.createReadStream(archivo).pipe(res)
        }

        if (!url.pathname.startsWith('/api/')) return next()

        const nombre = url.pathname.slice('/api/'.length)
        const archivo = path.join(root, 'api', `${nombre}.js`)
        if (!/^[a-z0-9-]+$/.test(nombre) || !fs.existsSync(archivo)) {
          return responderJson(res, 404, { error: 'Ruta de API desconocida' })
        }

        try {
          const modulo = await server.ssrLoadModule(archivo)
          const handler = modulo[req.method]
          if (typeof handler !== 'function') return responderJson(res, 405, { error: 'Método no permitido' })

          const conCuerpo = !['GET', 'HEAD'].includes(req.method)
          const request = new Request(url, {
            method: req.method,
            headers: cabeceras(req),
            body: conCuerpo ? await leerCuerpo(req) : undefined,
          })
          const response = await handler(request)

          res.statusCode = response.status
          response.headers.forEach((valor, nombreCabecera) => {
            if (nombreCabecera !== 'set-cookie') res.setHeader(nombreCabecera, valor)
          })
          const cookies = response.headers.getSetCookie()
          if (cookies.length) res.setHeader('set-cookie', cookies)
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (err) {
          server.ssrFixStacktrace(err)
          console.error(err)
          responderJson(res, 500, { error: err.message })
        }
      })
    },
  }
}
