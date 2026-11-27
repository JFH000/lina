<template>
  <dialog ref="dialogo" class="dialogo qr" aria-labelledby="qr-titulo" @close="$emit('cerrar')" @click="clicFuera">
    <header class="dialogo-cabecera">
      <h2 id="qr-titulo" class="dialogo-titulo">{{ cupon.titulo }}</h2>
      <button type="button" class="btn btn-texto btn-icono" aria-label="Cerrar" @click="cerrar">×</button>
    </header>

    <div class="dialogo-cuerpo">
      <div class="marco">
        <img v-if="qr" class="codigo" :src="qr" :alt="`Código QR del cupón ${cupon.titulo}`" />
      </div>

      <p v-if="error" class="mensaje-error" role="alert">{{ error }}</p>
      <p class="enlace">{{ enlace }}</p>
      <p class="ayuda">Al escanearlo se abre el cupón con sus fotos, título y descripción.</p>
    </div>

    <footer class="dialogo-pie">
      <button type="button" class="btn btn-secundario" @click="copiar">
        {{ copiado ? 'Enlace copiado' : 'Copiar enlace' }}
      </button>
      <a v-if="qr" class="btn btn-primario" :href="qr" :download="nombreArchivo">Descargar QR</a>
    </footer>
  </dialog>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import QRCode from 'qrcode'
import { urlDelCupon } from './api.js'

const props = defineProps({
  cupon: { type: Object, required: true },
})
defineEmits(['cerrar'])

const dialogo = ref(null)
const qr = ref('')
const error = ref('')
const copiado = ref(false)

const enlace = computed(() => urlDelCupon(props.cupon.id))

const nombreArchivo = computed(() => {
  const base = props.cupon.titulo
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)
  return `cupon-${base || props.cupon.id}.png`
})

function cerrar() {
  dialogo.value.close()
}

function clicFuera(e) {
  if (e.target === dialogo.value) cerrar()
}

async function copiar() {
  try {
    await navigator.clipboard.writeText(enlace.value)
    copiado.value = true
    setTimeout(() => (copiado.value = false), 2000)
  } catch {
    error.value = 'No se pudo copiar automáticamente. Selecciona el enlace y cópialo a mano.'
  }
}

onMounted(async () => {
  dialogo.value.showModal()
  try {
    qr.value = await QRCode.toDataURL(enlace.value, {
      width: 1024,
      margin: 4,
      errorCorrectionLevel: 'M',
      color: { dark: '#4a2f33', light: '#ffffff' },
    })
  } catch {
    error.value = 'No se pudo generar el código QR.'
  }
})
</script>

<style scoped>
.qr {
  width: min(460px, calc(100% - 32px));
}

.marco {
  display: grid;
  place-items: center;
  padding: 14px;
  margin: 4px auto 18px;
  width: min(300px, 100%);
  aspect-ratio: 1;
  background: #fff;
  border: 1px solid var(--linea);
  border-radius: 18px;
}

.codigo {
  width: 100%;
  height: auto;
  image-rendering: pixelated;
}

.enlace {
  margin: 0 0 6px;
  font-size: 1rem;
  text-align: center;
  word-break: break-all;
  user-select: all;
}

.ayuda {
  margin: 0;
  font-size: 1rem;
  text-align: center;
  color: var(--suave);
}

@media (max-width: 640px) {
  .qr {
    width: 100%;
  }

  .marco {
    width: min(320px, 100%);
    margin-top: 12px;
  }
}
</style>
