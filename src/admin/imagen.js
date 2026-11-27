// Reduce una foto en el navegador antes de subirla: así pesa poco, carga rápido en el
// celular y nunca supera el límite de tamaño de las funciones de Vercel.
const LADO_MAXIMO = 1800
const LIMITE_BYTES = 3.5 * 1024 * 1024

function cargarImagen(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error(`No se pudo leer "${file.name}". Prueba con una foto JPG o PNG.`))
    }
    img.src = url
  })
}

function aBlob(canvas, tipo, calidad) {
  return new Promise((resolve) => canvas.toBlob(resolve, tipo, calidad))
}

export async function prepararFoto(file) {
  // Los GIF se suben tal cual para no perder la animación.
  if (file.type === 'image/gif') {
    if (file.size > LIMITE_BYTES) throw new Error(`El GIF "${file.name}" pesa demasiado (máximo 3,5 MB).`)
    return file
  }

  const img = await cargarImagen(file)
  const escala = Math.min(1, LADO_MAXIMO / Math.max(img.naturalWidth, img.naturalHeight))
  const ancho = Math.round(img.naturalWidth * escala)
  const alto = Math.round(img.naturalHeight * escala)

  const canvas = document.createElement('canvas')
  canvas.width = ancho
  canvas.height = alto
  const ctx = canvas.getContext('2d')

  // PNG/WebP pueden tener transparencia (stickers): se intenta conservarla con WebP.
  if (file.type === 'image/png' || file.type === 'image/webp') {
    ctx.drawImage(img, 0, 0, ancho, alto)
    const webp = await aBlob(canvas, 'image/webp', 0.88)
    if (webp && webp.type === 'image/webp' && webp.size <= LIMITE_BYTES) return webp
    ctx.clearRect(0, 0, ancho, alto)
  }

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, ancho, alto)
  ctx.drawImage(img, 0, 0, ancho, alto)
  for (const calidad of [0.86, 0.75, 0.6]) {
    const jpg = await aBlob(canvas, 'image/jpeg', calidad)
    if (jpg && jpg.size <= LIMITE_BYTES) return jpg
  }
  throw new Error(`La foto "${file.name}" es demasiado grande.`)
}
