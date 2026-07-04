<template>
  <div
    class="puzzle-piece"
    :class="{ dragging }"
    :style="pieceStyle"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
  ></div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  pieceId: { type: Number, required: true },
  row: { type: Number, required: true },
  col: { type: Number, required: true },
  size: { type: Number, required: true },
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  imageUrl: { type: String, required: true },
})

const emit = defineEmits(['dragend'])

const dragging = ref(false)
const dragOffset = ref({ dx: 0, dy: 0 })
const pointerStart = ref({ x: 0, y: 0 })

function onPointerDown(event) {
  dragging.value = true
  dragOffset.value = { dx: 0, dy: 0 }
  pointerStart.value = { x: event.clientX, y: event.clientY }
  event.target.setPointerCapture(event.pointerId)
}

function onPointerMove(event) {
  if (!dragging.value) return
  dragOffset.value = {
    dx: event.clientX - pointerStart.value.x,
    dy: event.clientY - pointerStart.value.y,
  }
}

function onPointerUp(event) {
  if (!dragging.value) return
  dragging.value = false
  emit('dragend', {
    pieceId: props.pieceId,
    clientX: event.clientX,
    clientY: event.clientY,
  })
  dragOffset.value = { dx: 0, dy: 0 }
}

const pieceStyle = computed(() => {
  const bgSize = props.size * 3
  const bgX = -props.col * props.size
  const bgY = -props.row * props.size
  return {
    width: props.size + 'px',
    height: props.size + 'px',
    left: props.x + dragOffset.value.dx + 'px',
    top: props.y + dragOffset.value.dy + 'px',
    backgroundImage: `url(${props.imageUrl})`,
    backgroundSize: `${bgSize}px ${bgSize}px`,
    backgroundPosition: `${bgX}px ${bgY}px`,
    transition: dragging.value ? 'none' : 'left 0.25s ease, top 0.25s ease',
    zIndex: dragging.value ? 100 : 1,
  }
})
</script>

<style scoped>
.puzzle-piece {
  position: absolute;
  border-radius: 6px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
  touch-action: none;
  cursor: grab;
  background-repeat: no-repeat;
}

.puzzle-piece.dragging {
  cursor: grabbing;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
}
</style>
