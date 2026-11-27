<template>
  <div class="segmentos" role="group" :aria-label="etiqueta">
    <button
      type="button"
      class="segmento"
      :aria-pressed="modelValue === 'disponible'"
      :disabled="disabled"
      @click="elegir('disponible')"
    >
      Disponible
    </button>
    <button
      type="button"
      class="segmento usado"
      :aria-pressed="modelValue === 'usado'"
      :disabled="disabled"
      @click="elegir('usado')"
    >
      Usado
    </button>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: String, required: true },
  etiqueta: { type: String, default: 'Estado del cupón' },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])

function elegir(valor) {
  if (valor !== props.modelValue) emit('update:modelValue', valor)
}
</script>
