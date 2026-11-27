<template>
  <article class="tarjeta" :class="{ usado: cupon.estado === 'usado' }">
    <img class="miniatura" :class="{ sticker: !cupon.fotos.length }" :src="cupon.fotos[0] || '/foto.png'" alt="" />

    <div class="info">
      <h2 class="nombre">{{ cupon.titulo }}</h2>
      <p class="detalle">{{ detalle }}</p>
      <SelectorEstado
        :model-value="cupon.estado"
        :etiqueta="`Estado de ${cupon.titulo}`"
        :disabled="cambiando"
        @update:model-value="(estado) => $emit('cambiar-estado', estado)"
      />
    </div>

    <div v-if="!confirmando" class="acciones">
      <button type="button" class="btn btn-texto" @click="$emit('ver-qr')">Ver QR</button>
      <a class="btn btn-texto" :href="enlace" target="_blank" rel="noopener">Abrir</a>
      <button type="button" class="btn btn-texto" @click="$emit('editar')">Editar</button>
      <button type="button" class="btn btn-texto eliminar" @click="confirmando = true">Eliminar</button>
    </div>
    <div v-else class="acciones confirmar" role="alert">
      <span class="pregunta">¿Eliminar este cupón y sus fotos?</span>
      <button type="button" class="btn btn-secundario" @click="confirmando = false">No</button>
      <button type="button" class="btn btn-peligro" :disabled="eliminando" @click="$emit('eliminar')">
        {{ eliminando ? 'Eliminando…' : 'Sí, eliminar' }}
      </button>
    </div>
  </article>
</template>

<script setup>
import { computed, ref } from 'vue'
import SelectorEstado from './SelectorEstado.vue'
import { urlDelCupon } from './api.js'

const props = defineProps({
  cupon: { type: Object, required: true },
  cambiando: { type: Boolean, default: false },
  eliminando: { type: Boolean, default: false },
})
defineEmits(['cambiar-estado', 'ver-qr', 'editar', 'eliminar'])

const confirmando = ref(false)
const enlace = computed(() => urlDelCupon(props.cupon.id))

const detalle = computed(() => {
  const { fotos, estado, usadoEn } = props.cupon
  const nFotos = fotos.length === 1 ? '1 foto' : `${fotos.length || 'Sin'} fotos`
  if (estado === 'usado' && usadoEn) {
    const fecha = new Date(usadoEn).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })
    return `${nFotos}, usado el ${fecha}`
  }
  return nFotos
})
</script>

<style scoped>
.tarjeta {
  display: grid;
  grid-template-columns: 104px 1fr;
  grid-template-areas:
    'foto info'
    'acciones acciones';
  background: var(--papel);
  border: 1px solid var(--linea);
  border-radius: 18px;
  overflow: hidden;
}

.miniatura {
  grid-area: foto;
  width: 104px;
  height: 100%;
  min-height: 132px;
  object-fit: cover;
  background: var(--color-primary);
}

.miniatura.sticker {
  object-fit: contain;
  padding: 14px;
}

.usado .miniatura {
  filter: grayscale(0.6);
}

.info {
  grid-area: info;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 14px 16px 16px;
}

.nombre {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.2;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.detalle {
  margin: 0 0 8px;
  font-size: 1rem;
  color: var(--suave);
}

.acciones {
  grid-area: acciones;
  display: flex;
  border-top: 1px solid var(--linea);
  padding: 4px;
}

.acciones .btn {
  flex: 1;
  padding: 0 6px;
  font-size: 1.02rem;
}

.eliminar {
  color: var(--peligro);
}

.confirmar {
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #fdf1f1;
}

.confirmar .pregunta {
  flex: 1 1 100%;
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--peligro);
}

.confirmar .btn {
  min-height: 40px;
}
</style>
