<template>
  <div
    class="carrusel"
    :class="{ 'sin-fotos': !fotos.length }"
    role="region"
    aria-roledescription="carrusel"
    :aria-label="`Fotos de ${titulo}`"
    @pointerdown="alTocar"
    @pointerup="alSoltar"
    @pointercancel="tocando = false"
  >
    <img v-if="!fotos.length" class="sticker" src="/foto.png" alt="" />
    <img
      v-for="(foto, i) in fotos"
      :key="foto"
      class="foto"
      :class="{ activa: listo && i === actual }"
      :style="{ transformOrigin: ORIGENES[i % ORIGENES.length] }"
      :src="foto"
      :alt="`Foto ${i + 1} de ${fotos.length}`"
      :aria-hidden="i !== actual"
      decoding="async"
      draggable="false"
    />

    <div v-if="fotos.length > 1" class="puntos">
      <button
        v-for="(foto, i) in fotos"
        :key="foto"
        type="button"
        class="punto"
        :class="{ activo: i === actual }"
        :aria-label="`Ver foto ${i + 1} de ${fotos.length}`"
        :aria-current="i === actual"
        @click.stop="irA(i)"
      ></button>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  fotos: { type: Array, default: () => [] },
  titulo: { type: String, default: '' },
  intervalo: { type: Number, default: 4500 },
})

// Cada foto se acerca hacia un punto distinto, para que el loop no se sienta repetitivo.
const ORIGENES = ['50% 50%', '20% 25%', '80% 70%', '75% 20%', '25% 80%']

const actual = ref(0)
const tocando = ref(false)
// Se activa un frame después de montar, para que la primera foto también entre con fundido y zoom.
const listo = ref(false)
let temporizador = null
let inicioX = 0

function avanzar(paso = 1) {
  const total = props.fotos.length
  if (total < 2) return
  actual.value = (actual.value + paso + total) % total
}

function reiniciar() {
  clearInterval(temporizador)
  if (props.fotos.length > 1) {
    temporizador = setInterval(() => {
      if (!tocando.value && !document.hidden) avanzar()
    }, props.intervalo)
  }
}

function irA(i) {
  actual.value = i
  reiniciar()
}

function alTocar(e) {
  tocando.value = true
  inicioX = e.clientX
}

function alSoltar(e) {
  tocando.value = false
  const delta = e.clientX - inicioX
  if (Math.abs(delta) > 40) {
    avanzar(delta < 0 ? 1 : -1)
    reiniciar()
  }
}

watch(
  () => props.fotos.length,
  () => {
    actual.value = 0
    reiniciar()
  },
)

onMounted(() => {
  requestAnimationFrame(() => requestAnimationFrame(() => (listo.value = true)))
  reiniciar()
})
onBeforeUnmount(() => clearInterval(temporizador))
</script>

<style scoped>
.carrusel {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--color-primary);
  touch-action: pan-y;
  user-select: none;
}

.foto {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transform: scale(1);
  /* Al salir: se desvanece y, ya invisible, vuelve a su tamaño. */
  transition:
    opacity 1.2s ease,
    transform 0s linear 1.2s;
}

.foto.activa {
  opacity: 1;
  transform: scale(1.09);
  transition:
    opacity 1.2s ease,
    transform 7s linear;
}

.sin-fotos {
  display: grid;
  place-items: center;
  background: linear-gradient(160deg, #fbd3db, var(--color-primary));
}

.sticker {
  width: 62%;
  max-width: 280px;
  border-radius: 22px;
  transform: rotate(-3deg);
  box-shadow: 0 14px 28px rgba(140, 60, 80, 0.22);
}

.puntos {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 22px;
  display: flex;
  justify-content: center;
  gap: 4px;
}

.punto {
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  display: grid;
  place-items: center;
}

.punto::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.6);
  box-shadow: 0 1px 3px rgba(60, 20, 30, 0.35);
  transition:
    width 0.3s ease,
    background 0.3s ease;
}

.punto.activo::before {
  width: 22px;
  background: #fff;
}

.punto:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 0;
  border-radius: 6px;
}

@media (prefers-reduced-motion: reduce) {
  .foto,
  .foto.activa {
    transform: none;
    transition: opacity 0.4s ease;
  }
}
</style>
