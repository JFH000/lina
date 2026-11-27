<template>
  <main class="pagina">
    <Transition name="fade" mode="out-in">
      <p v-if="estado === 'cargando'" key="cargando" class="aviso cargando script">Abriendo tu cupón…</p>

      <article v-else-if="estado === 'listo'" key="cupon" class="ticket" :class="{ usado }">
        <div class="ticket-fotos">
          <FotoCarrusel :fotos="cupon.fotos" :titulo="cupon.titulo" />
        </div>

        <div class="ticket-texto">
          <h1 class="titulo script">{{ cupon.titulo }}</h1>
          <p v-if="cupon.descripcion" class="descripcion">{{ cupon.descripcion }}</p>
          <p v-if="!usado && nota" class="estado">{{ nota }}</p>
          <p v-else class="sello">
            <span class="sello-texto" aria-hidden="true">Canjeado</span>
            <span v-if="fechaCorta" class="sello-fecha" aria-hidden="true">{{ fechaCorta }}</span>
            <span class="solo-lectores">Canjeado{{ fechaUso ? ` el ${fechaUso}` : '' }}</span>
          </p>
        </div>
      </article>

      <div v-else key="aviso" class="aviso">
        <img class="aviso-sticker" src="/foto.png" alt="" />
        <p class="aviso-titulo script">{{ aviso.titulo }}</p>
        <p class="aviso-texto">{{ aviso.texto }}</p>
        <button v-if="estado === 'error'" type="button" class="boton" @click="cargar">Intentar de nuevo</button>
      </div>
    </Transition>
  </main>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import FotoCarrusel from './FotoCarrusel.vue'
import { NOTA_POR_DEFECTO } from './textos.js'

const estado = ref('cargando') // cargando | listo | no-existe | error
const cupon = ref(null)

const usado = computed(() => cupon.value?.estado === 'usado')
const nota = computed(() => cupon.value?.nota ?? NOTA_POR_DEFECTO)

const fecha = (opciones) =>
  cupon.value?.usadoEn ? new Date(cupon.value.usadoEn).toLocaleDateString('es', opciones) : ''
const fechaUso = computed(() => fecha({ day: 'numeric', month: 'long', year: 'numeric' }))
const fechaCorta = computed(() => fecha({ day: '2-digit', month: '2-digit', year: 'numeric' }))

const aviso = computed(() =>
  estado.value === 'error'
    ? { titulo: 'No se pudo abrir', texto: 'Revisa tu conexión a internet y vuelve a intentarlo.' }
    : { titulo: 'Este cupón no existe', texto: 'Vuelve a escanear el código QR o revisa que el enlace esté completo.' },
)

async function cargar() {
  const id = new URLSearchParams(location.search).get('id')
  if (!id) {
    estado.value = 'no-existe'
    return
  }
  estado.value = 'cargando'
  try {
    const res = await fetch(`/api/cupon?id=${encodeURIComponent(id)}`)
    if (res.status === 404 || res.status === 400) {
      estado.value = 'no-existe'
      return
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    cupon.value = await res.json()
    document.title = cupon.value.titulo
    estado.value = 'listo'
  } catch {
    estado.value = 'error'
  }
}

onMounted(cargar)
</script>

<style scoped>
.pagina {
  --papel: #fffaf6;
  --vino: #a8445f;
  --suave: #8a6b6b;
  --muesca: 15px;
  --radio: 24px;

  min-height: 100vh;
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: max(20px, env(safe-area-inset-top)) 16px max(28px, env(safe-area-inset-bottom));
  background:
    radial-gradient(circle at 15% 10%, rgba(247, 182, 194, 0.35), transparent 45%),
    radial-gradient(circle at 85% 90%, rgba(247, 182, 194, 0.3), transparent 50%),
    var(--color-bg);
}

/* ---------- Ticket ---------- */

.ticket {
  position: relative;
  width: min(100%, 440px);
  display: flex;
  flex-direction: column;
  /* drop-shadow respeta las muescas recortadas, así la sombra tiene forma de ticket */
  filter: drop-shadow(0 22px 28px rgba(150, 60, 85, 0.16)) drop-shadow(0 3px 6px rgba(150, 60, 85, 0.1));
}

.ticket-fotos {
  position: relative;
  aspect-ratio: 4 / 5;
  border-radius: var(--radio) var(--radio) 0 0;
  overflow: hidden;
  -webkit-mask:
    radial-gradient(circle at 0 100%, transparent var(--muesca), #000 calc(var(--muesca) + 0.5px)) left / 50.5% 100%
      no-repeat,
    radial-gradient(circle at 100% 100%, transparent var(--muesca), #000 calc(var(--muesca) + 0.5px)) right / 50.5%
      100% no-repeat;
  mask:
    radial-gradient(circle at 0 100%, transparent var(--muesca), #000 calc(var(--muesca) + 0.5px)) left / 50.5% 100%
      no-repeat,
    radial-gradient(circle at 100% 100%, transparent var(--muesca), #000 calc(var(--muesca) + 0.5px)) right / 50.5%
      100% no-repeat;
}

.ticket-fotos > :deep(.carrusel) {
  position: absolute;
  inset: 0;
  height: auto;
}

.ticket-texto {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 30px 28px 30px;
  border-radius: 0 0 var(--radio) var(--radio);
  background:
    radial-gradient(circle at 0 0, transparent var(--muesca), var(--papel) calc(var(--muesca) + 0.5px)) left / 50.5%
      100% no-repeat,
    radial-gradient(circle at 100% 0, transparent var(--muesca), var(--papel) calc(var(--muesca) + 0.5px)) right /
      50.5% 100% no-repeat;
}

/* La línea perforada entre la foto y el texto */
.ticket-texto::before {
  content: '';
  position: absolute;
  top: 0;
  left: calc(var(--muesca) + 10px);
  right: calc(var(--muesca) + 10px);
  border-top: 2px dashed rgba(212, 106, 134, 0.4);
}

.titulo {
  margin: 0 0 12px;
  font-size: clamp(2.3rem, 9vw, 3rem);
  line-height: 1.08;
  color: var(--color-accent);
  overflow-wrap: anywhere;
}

.descripcion {
  margin: 0 0 22px;
  font-size: 1.22rem;
  line-height: 1.6;
  white-space: pre-line;
  overflow-wrap: anywhere;
  max-width: 34em;
}

.estado {
  margin: 0;
  white-space: pre-line;
  overflow-wrap: anywhere;
  font-size: 1.12rem;
  font-style: italic;
  color: var(--suave);
}

.estado::before {
  content: '♥';
  font-style: normal;
  color: var(--color-primary-dark);
  margin-right: 8px;
}

/* ---------- Estado usado ---------- */

.usado .ticket-fotos :deep(.foto) {
  filter: grayscale(0.55) contrast(0.95);
}

.sello {
  align-self: flex-end;
  margin: 2px 4px 0 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 16px 6px;
  border: 3px double var(--vino);
  border-radius: 10px;
  color: var(--vino);
  transform: rotate(-11deg);
  opacity: 0.82;
  mix-blend-mode: multiply;
  pointer-events: none;
  animation: sellar 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.3) 0.5s both;
}

.sello-texto {
  font-weight: 600;
  font-size: 1.5rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  line-height: 1;
}

.sello-fecha {
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  margin-top: 4px;
}

.solo-lectores {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@keyframes sellar {
  from {
    opacity: 0;
    transform: rotate(-11deg) scale(1.8);
  }
  to {
    opacity: 0.82;
    transform: rotate(-11deg) scale(1);
  }
}

/* ---------- Avisos ---------- */

.aviso {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  max-width: 340px;
}

.cargando {
  font-size: 1.8rem;
  color: var(--color-accent);
  animation: latido 1.6s ease-in-out infinite;
}

@keyframes latido {
  50% {
    opacity: 0.45;
  }
}

.aviso-sticker {
  width: 140px;
  margin-bottom: 8px;
  border-radius: 18px;
}

.aviso-titulo {
  margin: 0;
  font-size: 2rem;
  color: var(--color-accent);
}

.aviso-texto {
  margin: 0 0 12px;
  font-size: 1.15rem;
  line-height: 1.5;
}

.boton {
  font-family: inherit;
  font-size: 1.1rem;
  font-weight: 600;
  padding: 12px 28px;
  border: 0;
  border-radius: 999px;
  background: var(--vino);
  color: #fff;
  cursor: pointer;
}

.boton:focus-visible {
  outline: 3px solid var(--color-primary);
  outline-offset: 3px;
}

/* ---------- Escritorio: ticket horizontal ---------- */

@media (min-width: 820px) {
  .pagina {
    padding: 40px;
  }

  .ticket {
    flex-direction: row;
    width: min(100%, 960px);
  }

  .ticket-fotos {
    flex: 0 0 54%;
    aspect-ratio: auto;
    /* Crece con el texto si la descripción es larga, para que ambas mitades midan lo mismo. */
    min-height: max(460px, min(640px, calc(100svh - 80px)));
    border-radius: var(--radio) 0 0 var(--radio);
    -webkit-mask:
      radial-gradient(circle at 100% 0, transparent var(--muesca), #000 calc(var(--muesca) + 0.5px)) top / 100% 50.5%
        no-repeat,
      radial-gradient(circle at 100% 100%, transparent var(--muesca), #000 calc(var(--muesca) + 0.5px)) bottom / 100%
        50.5% no-repeat;
    mask:
      radial-gradient(circle at 100% 0, transparent var(--muesca), #000 calc(var(--muesca) + 0.5px)) top / 100% 50.5%
        no-repeat,
      radial-gradient(circle at 100% 100%, transparent var(--muesca), #000 calc(var(--muesca) + 0.5px)) bottom / 100%
        50.5% no-repeat;
  }

  .ticket-texto {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 48px 52px;
    border-radius: 0 var(--radio) var(--radio) 0;
    background:
      radial-gradient(circle at 0 0, transparent var(--muesca), var(--papel) calc(var(--muesca) + 0.5px)) top / 100%
        50.5% no-repeat,
      radial-gradient(circle at 0 100%, transparent var(--muesca), var(--papel) calc(var(--muesca) + 0.5px)) bottom /
        100% 50.5% no-repeat;
  }

  .ticket-texto::before {
    top: calc(var(--muesca) + 10px);
    bottom: calc(var(--muesca) + 10px);
    left: 0;
    right: auto;
    border-top: 0;
    border-left: 2px dashed rgba(212, 106, 134, 0.4);
  }

  .titulo {
    font-size: clamp(2.8rem, 4.2vw, 3.8rem);
    margin-bottom: 18px;
  }

  .descripcion {
    font-size: 1.32rem;
  }

  .sello-texto {
    font-size: 1.8rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sello,
  .cargando {
    animation: none;
  }
}
</style>
