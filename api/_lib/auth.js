import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { HttpError } from './http.js'

const COOKIE = 'cupones_admin'
const DURACION_SEGUNDOS = 30 * 24 * 60 * 60

function passwordConfigurada() {
  const password = process.env.ADMIN_PASSWORD
  if (!password) throw new HttpError(500, 'Falta la variable de entorno ADMIN_PASSWORD')
  return password
}

function secreto() {
  return process.env.ADMIN_SESSION_SECRET || passwordConfigurada()
}

function firmar(valor) {
  return createHmac('sha256', secreto()).update(valor).digest('base64url')
}

// Compara dos textos en tiempo constante (sin filtrar la longitud).
function iguales(a, b) {
  const ha = createHash('sha256').update(String(a)).digest()
  const hb = createHash('sha256').update(String(b)).digest()
  return timingSafeEqual(ha, hb)
}

export function passwordCorrecta(intento) {
  const password = passwordConfigurada()
  return typeof intento === 'string' && iguales(intento, password)
}

function cookie(valor, maxAge, request) {
  const segura = Boolean(process.env.VERCEL) || request.url.startsWith('https:')
  return `${COOKIE}=${valor}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${segura ? '; Secure' : ''}`
}

export function cookieDeSesion(request) {
  const vence = Math.floor(Date.now() / 1000) + DURACION_SEGUNDOS
  return cookie(`${vence}.${firmar(`admin.${vence}`)}`, DURACION_SEGUNDOS, request)
}

export function cookieDeCierre(request) {
  return cookie('', 0, request)
}

function leerCookie(request) {
  const cabecera = request.headers.get('cookie') || ''
  for (const parte of cabecera.split(';')) {
    const [nombre, ...resto] = parte.trim().split('=')
    if (nombre === COOKIE) return resto.join('=')
  }
  return null
}

export function estaAutenticado(request) {
  const valor = leerCookie(request)
  if (!valor) return false
  const [vence, firma] = valor.split('.')
  if (!vence || !firma || Number(vence) < Date.now() / 1000) return false
  return iguales(firma, firmar(`admin.${vence}`))
}

export function exigirAdmin(request) {
  if (!estaAutenticado(request)) throw new HttpError(401, 'Tu sesión terminó. Vuelve a entrar con la contraseña.')
}
