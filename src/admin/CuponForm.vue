<template>
  <dialog ref="dialogo" class="dialogo" aria-labelledby="form-titulo" @cancel="alCancelar" @close="$emit('cerrar')">
    <form class="formulario" novalidate @submit.prevent="guardar">
      <header class="dialogo-cabecera">
        <h2 id="form-titulo" class="dialogo-titulo">{{ cupon ? 'Editar cupón' : 'Nuevo cupón' }}</h2>
        <button
          type="button"
          class="btn btn-texto btn-icono"
          aria-label="Cerrar sin guardar"
          :disabled="guardando"
          @click="cerrar"
        >
          ×
        </button>
      </header>

      <div class="dialogo-cuerpo cuerpo">
        <label class="campo">
          <span class="campo-etiqueta">Título</span>
          <input ref="campoTitulo" v-model="titulo" type="text" maxlength="120" placeholder="Vale por una cena" required />
        </label>

        <label class="campo">
          <span class="campo-etiqueta">Descripción</span>
          <textarea
            v-model="descripcion"
            maxlength="2000"
            rows="5"
            placeholder="Lo que incluye, cuándo se puede usar, alguna dedicatoria…"
          ></textarea>
        </label>

        <label class="campo">
          <span class="campo-etiqueta">Mensaje al final</span>
          <span class="campo-ayuda">
            Aparece debajo de la descripción mientras el cupón está disponible. Déjalo vacío para no mostrar nada.
          </span>
          <input v-model="nota" type="text" maxlength="200" :placeholder="NOTA_POR_DEFECTO" />
        </label>

        <fieldset class="campo fotos-campo">
          <legend class="campo-etiqueta">Fotos</legend>
          <p class="campo-ayuda">
            Se muestran en este orden, pasando en loop. La primera es la portada. Máximo {{ MAX_FOTOS }}.
          </p>

          <ul class="fotos">
            <li v-for="(foto, i) in fotos" :key="foto.clave" class="foto">
              <img :src="foto.vista" :alt="`Foto ${i + 1}`" />
              <span v-if="i === 0" class="portada">Portada</span>
              <button
                type="button"
                class="quitar"
                :aria-label="`Quitar foto ${i + 1}`"
                :disabled="guardando"
                @click="quitar(i)"
              >
                ×
              </button>
              <div v-if="fotos.length > 1" class="mover">
                <button
                  type="button"
                  :aria-label="`Mover foto ${i + 1} antes`"
                  :disabled="guardando || i === 0"
                  @click="mover(i, -1)"
                >
                  ‹
                </button>
                <button
                  type="button"
                  :aria-label="`Mover foto ${i + 1} después`"
                  :disabled="guardando || i === fotos.length - 1"
                  @click="mover(i, 1)"
                >
                  ›
                </button>
              </div>
            </li>
            <li v-if="fotos.length < MAX_FOTOS">
              <label class="anadir" :class="{ deshabilitado: guardando }">
                <input
                  class="visualmente-oculto"
                  type="file"
                  accept="image/*"
                  multiple
                  :disabled="guardando"
                  @change="anadir"
                />
                <span class="anadir-mas" aria-hidden="true">+</span>
                <span>Añadir fotos</span>
              </label>
            </li>
          </ul>
        </fieldset>

        <div class="campo">
          <span class="campo-etiqueta">Estado</span>
          <SelectorEstado v-model="estado" etiqueta="Estado del cupón" :disabled="guardando" />
        </div>

        <p v-if="error" class="mensaje-error" role="alert">{{ error }}</p>
      </div>

      <footer class="dialogo-pie">
        <button type="button" class="btn btn-secundario" :disabled="guardando" @click="cerrar">Cancelar</button>
        <button type="submit" class="btn btn-primario" :disabled="guardando">{{ textoGuardar }}</button>
      </footer>
    </form>
  </dialog>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SelectorEstado from './SelectorEstado.vue'
import { api } from './api.js'
import { prepararFoto } from './imagen.js'
import { NOTA_POR_DEFECTO } from '../cupons/textos.js'

const MAX_FOTOS = 12

const props = defineProps({
  cupon: { type: Object, default: null },
})
const emit = defineEmits(['guardado', 'cerrar', 'sesion-vencida'])

const dialogo = ref(null)
const campoTitulo = ref(null)

const titulo = ref(props.cupon?.titulo ?? '')
const descripcion = ref(props.cupon?.descripcion ?? '')
const nota = ref(props.cupon ? (props.cupon.nota ?? NOTA_POR_DEFECTO) : NOTA_POR_DEFECTO)
const estado = ref(props.cupon?.estado ?? 'disponible')
// Cada foto: { clave, vista, url? (ya subida), archivo? (pendiente de subir) }
let contador = 0
const fotos = ref((props.cupon?.fotos ?? []).map((url) => ({ clave: `f${contador++}`, vista: url, url })))

const guardando = ref(false)
const progreso = ref('')
const error = ref('')

const textoGuardar = computed(() => {
  if (progreso.value) return progreso.value
  if (guardando.value) return 'Guardando…'
  return props.cupon ? 'Guardar cambios' : 'Crear cupón'
})

function anadir(evento) {
  const archivos = [...evento.target.files].filter((f) => f.type.startsWith('image/'))
  const espacio = MAX_FOTOS - fotos.value.length
  if (archivos.length > espacio) error.value = `Solo caben ${MAX_FOTOS} fotos; se añadieron las primeras ${espacio}.`
  else error.value = ''
  for (const archivo of archivos.slice(0, espacio)) {
    fotos.value.push({ clave: `f${contador++}`, vista: URL.createObjectURL(archivo), archivo })
  }
  evento.target.value = ''
}

function liberar(foto) {
  if (foto.archivo) URL.revokeObjectURL(foto.vista)
}

function quitar(i) {
  liberar(fotos.value[i])
  fotos.value.splice(i, 1)
}

function mover(i, paso) {
  const lista = fotos.value
  ;[lista[i], lista[i + paso]] = [lista[i + paso], lista[i]]
}

function cerrar() {
  if (!guardando.value) dialogo.value.close()
}

function alCancelar(e) {
  if (guardando.value) e.preventDefault()
}

async function guardar() {
  error.value = ''
  if (!titulo.value.trim()) {
    error.value = 'Escribe un título para el cupón.'
    campoTitulo.value.focus()
    return
  }

  guardando.value = true
  try {
    const pendientes = fotos.value.filter((f) => !f.url)
    for (const [n, foto] of pendientes.entries()) {
      progreso.value = `Subiendo foto ${n + 1} de ${pendientes.length}…`
      const blob = await prepararFoto(foto.archivo)
      const { url } = await api.subirFoto(blob)
      foto.url = url // si algo falla después, al reintentar no se vuelve a subir
    }
    progreso.value = ''

    const datos = {
      titulo: titulo.value,
      descripcion: descripcion.value,
      nota: nota.value,
      fotos: fotos.value.map((f) => f.url),
      estado: estado.value,
    }
    const { cupon } = props.cupon ? await api.actualizar(props.cupon.id, datos) : await api.crear(datos)
    emit('guardado', cupon)
    guardando.value = false
    dialogo.value.close()
  } catch (err) {
    if (err.status === 401) emit('sesion-vencida')
    error.value = err.message
    progreso.value = ''
    guardando.value = false
  }
}

onMounted(() => {
  dialogo.value.showModal()
  if (!props.cupon) campoTitulo.value.focus()
})

onBeforeUnmount(() => fotos.value.forEach(liberar))
</script>

<style scoped>
.formulario {
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
}

.cuerpo {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.fotos-campo {
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}

.fotos-campo legend {
  padding: 0;
  margin-bottom: 2px;
}

.fotos {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
  gap: 10px;
}

.foto {
  position: relative;
  aspect-ratio: 4 / 5;
  border-radius: 12px;
  overflow: hidden;
  background: var(--rosa-claro);
}

.foto img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.portada {
  position: absolute;
  left: 6px;
  top: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--vino);
}

.quitar,
.mover button {
  border: 0;
  background: rgba(255, 255, 255, 0.92);
  color: var(--color-text);
  font-family: inherit;
  cursor: pointer;
  display: grid;
  place-items: center;
  box-shadow: 0 1px 4px rgba(90, 40, 55, 0.2);
}

.quitar {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 30px;
  height: 30px;
  border-radius: 999px;
  font-size: 1.3rem;
  line-height: 1;
}

.mover {
  position: absolute;
  left: 6px;
  right: 6px;
  bottom: 6px;
  display: flex;
  justify-content: space-between;
}

.mover button {
  width: 32px;
  height: 30px;
  border-radius: 10px;
  font-size: 1.4rem;
  line-height: 1;
}

.quitar:disabled,
.mover button:disabled {
  opacity: 0.4;
  cursor: default;
}

.quitar:focus-visible,
.mover button:focus-visible,
.anadir:focus-within {
  outline: 3px solid var(--color-primary);
  outline-offset: 2px;
}

.anadir {
  aspect-ratio: 4 / 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border: 2px dashed var(--color-primary-dark);
  border-radius: 12px;
  color: var(--vino);
  font-weight: 600;
  font-size: 1rem;
  text-align: center;
  cursor: pointer;
  padding: 8px;
  transition: background 0.15s ease;
}

.anadir:hover {
  background: var(--rosa-claro);
}

.anadir.deshabilitado {
  opacity: 0.5;
  cursor: not-allowed;
}

.anadir-mas {
  font-size: 2rem;
  font-weight: 400;
  line-height: 1;
}

.visualmente-oculto {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
