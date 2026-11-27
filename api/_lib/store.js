// Almacenamiento de cupones.
// - En Vercel: datos en Upstash Redis (REST) y fotos en Vercel Blob.
// - En local sin credenciales: datos en .data/cupones.json y fotos en .data/uploads/.
import { randomBytes } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { put, del } from '@vercel/blob'
import { HttpError } from './http.js'

const HASH = 'cupones'
export const CARPETA_DATOS = path.join(process.cwd(), '.data')
const ARCHIVO_DATOS = path.join(CARPETA_DATOS, 'cupones.json')
export const CARPETA_FOTOS = path.join(CARPETA_DATOS, 'uploads')
export const PREFIJO_FOTOS_LOCAL = '/__uploads/'

export function nuevoId(bytes = 8) {
  return randomBytes(bytes).toString('base64url')
}

const enVercel = () => Boolean(process.env.VERCEL)

function configRedis() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? { url, token } : null
}

function usarRedis() {
  if (configRedis()) return true
  if (enVercel()) {
    throw new HttpError(500, 'Falta conectar una base de datos Upstash Redis al proyecto en Vercel')
  }
  return false
}

function usarBlob() {
  // Los almacenamientos Blob nuevos se conectan con BLOB_STORE_ID (+ token OIDC que Vercel
  // inyecta en cada petición); los antiguos, con BLOB_READ_WRITE_TOKEN. El SDK acepta ambos.
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return true
  if (enVercel()) {
    throw new HttpError(500, 'Falta conectar un almacenamiento Vercel Blob al proyecto en Vercel')
  }
  return false
}

async function redis(...comando) {
  const { url, token } = configRedis()
  const res = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(comando),
  })
  const cuerpo = await res.json().catch(() => ({}))
  if (!res.ok || cuerpo.error) throw new Error(`Redis ${comando[0]}: ${cuerpo.error || res.status}`)
  return cuerpo.result
}

// ---------- Archivo local (solo desarrollo) ----------

async function leerLocal() {
  try {
    return JSON.parse(await fs.readFile(ARCHIVO_DATOS, 'utf8'))
  } catch (err) {
    if (err.code === 'ENOENT') return {}
    throw err
  }
}

async function escribirLocal(datos) {
  await fs.mkdir(CARPETA_DATOS, { recursive: true })
  await fs.writeFile(ARCHIVO_DATOS, JSON.stringify(datos, null, 2))
}

// ---------- Cupones ----------

export async function listarCupones() {
  let cupones
  if (usarRedis()) {
    const plano = (await redis('HGETALL', HASH)) || []
    cupones = []
    for (let i = 1; i < plano.length; i += 2) cupones.push(JSON.parse(plano[i]))
  } else {
    cupones = Object.values(await leerLocal())
  }
  return cupones.sort((a, b) => b.creadoEn.localeCompare(a.creadoEn))
}

export async function obtenerCupon(id) {
  if (usarRedis()) {
    const valor = await redis('HGET', HASH, id)
    return valor ? JSON.parse(valor) : null
  }
  return (await leerLocal())[id] || null
}

export async function guardarCupon(cupon) {
  if (usarRedis()) {
    await redis('HSET', HASH, cupon.id, JSON.stringify(cupon))
    return
  }
  const datos = await leerLocal()
  datos[cupon.id] = cupon
  await escribirLocal(datos)
}

export async function borrarCupon(id) {
  if (usarRedis()) {
    await redis('HDEL', HASH, id)
    return
  }
  const datos = await leerLocal()
  delete datos[id]
  await escribirLocal(datos)
}

// ---------- Contadores (límite de intentos de login) ----------

const contadoresLocales = new Map()

export async function leerContador(clave) {
  if (usarRedis()) return Number(await redis('GET', clave)) || 0
  const c = contadoresLocales.get(clave)
  if (!c || c.vence < Date.now()) return 0
  return c.valor
}

export async function sumarContador(clave, segundos) {
  if (usarRedis()) {
    const valor = await redis('INCR', clave)
    if (valor === 1) await redis('EXPIRE', clave, segundos)
    return valor
  }
  const actual = await leerContador(clave)
  const vence = actual ? contadoresLocales.get(clave).vence : Date.now() + segundos * 1000
  contadoresLocales.set(clave, { valor: actual + 1, vence })
  return actual + 1
}

export async function borrarContador(clave) {
  if (usarRedis()) {
    await redis('DEL', clave)
    return
  }
  contadoresLocales.delete(clave)
}

// ---------- Fotos ----------

const EXTENSIONES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

export function tipoFotoPermitido(tipo) {
  return Object.hasOwn(EXTENSIONES, tipo)
}

export function esUrlDeFoto(url) {
  if (typeof url !== 'string') return false
  if (url.startsWith(PREFIJO_FOTOS_LOCAL)) return /^\/__uploads\/[A-Za-z0-9_-]+\.(jpg|png|webp|gif)$/.test(url)
  try {
    const { protocol, hostname } = new URL(url)
    return protocol === 'https:' && hostname.endsWith('.blob.vercel-storage.com')
  } catch {
    return false
  }
}

export async function subirFoto(buffer, tipo) {
  const nombre = `${nuevoId(12)}.${EXTENSIONES[tipo]}`
  if (usarBlob()) {
    const blob = await put(`cupones/${nombre}`, buffer, {
      access: 'public',
      contentType: tipo,
      addRandomSuffix: false,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    })
    return blob.url
  }
  await fs.mkdir(CARPETA_FOTOS, { recursive: true })
  await fs.writeFile(path.join(CARPETA_FOTOS, nombre), buffer)
  return PREFIJO_FOTOS_LOCAL + nombre
}

// Borra fotos que ya no usa ningún cupón. Los fallos no interrumpen la operación principal.
export async function borrarFotos(urls) {
  const locales = urls.filter((u) => u.startsWith(PREFIJO_FOTOS_LOCAL))
  const remotas = urls.filter((u) => !u.startsWith(PREFIJO_FOTOS_LOCAL) && esUrlDeFoto(u))
  try {
    if (remotas.length && usarBlob()) await del(remotas)
    for (const url of locales) {
      await fs.rm(path.join(CARPETA_FOTOS, path.basename(url)), { force: true })
    }
  } catch (err) {
    console.error('No se pudieron borrar algunas fotos', err)
  }
}
