<template>
  <div class="puzzle-wrap">
    <img class="reference-thumb" :src="imageUrl" alt="Referencia de la foto completa" />
    <div class="puzzle-stage" ref="stageEl">
      <div class="board" ref="boardEl">
        <div
          v-for="i in 9"
          :key="'cell-' + (i - 1)"
          class="board-cell"
          :ref="(el) => (boardCellEls[i - 1] = el)"
        ></div>
      </div>
      <div class="tray" ref="trayEl">
        <div
          v-for="i in 9"
          :key="'slot-' + (i - 1)"
          class="tray-slot"
          :ref="(el) => (traySlotEls[i - 1] = el)"
        ></div>
      </div>
      <PuzzlePiece
        v-for="piece in pieces"
        :key="piece.id"
        :piece-id="piece.id"
        :row="Math.floor(piece.id / 3)"
        :col="piece.id % 3"
        :size="cellSize"
        :x="pieceX(piece)"
        :y="pieceY(piece)"
        :image-url="imageUrl"
        @dragend="handleDragEnd"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import PuzzlePiece from './PuzzlePiece.vue'

const props = defineProps({
  imageUrl: { type: String, required: true },
})

const emit = defineEmits(['completado'])

const GRID = 3
const TOTAL = GRID * GRID

const stageEl = ref(null)
const boardEl = ref(null)
const trayEl = ref(null)
const boardCellEls = ref([])
const traySlotEls = ref([])

const cellSize = ref(80)
const boardRects = ref(Array(TOTAL).fill({ x: 0, y: 0 }))
const trayRects = ref(Array(TOTAL).fill({ x: 0, y: 0 }))

function shuffledIds() {
  const ids = Array.from({ length: TOTAL }, (_, i) => i)
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids
}

const pieces = reactive(
  shuffledIds().map((id, trayIndex) => ({
    id,
    location: { type: 'tray', index: trayIndex },
  }))
)

function measureLayout() {
  const stageRect = stageEl.value.getBoundingClientRect()
  boardRects.value = boardCellEls.value.map((el) => {
    const r = el.getBoundingClientRect()
    return { x: r.left - stageRect.left, y: r.top - stageRect.top }
  })
  trayRects.value = traySlotEls.value.map((el) => {
    const r = el.getBoundingClientRect()
    return { x: r.left - stageRect.left, y: r.top - stageRect.top }
  })
  if (boardCellEls.value[0]) {
    cellSize.value = boardCellEls.value[0].getBoundingClientRect().width
  }
}

onMounted(async () => {
  await nextTick()
  measureLayout()
  window.addEventListener('resize', measureLayout)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', measureLayout)
})

function rectFor(location) {
  const list = location.type === 'board' ? boardRects.value : trayRects.value
  return list[location.index] || { x: 0, y: 0 }
}

function pieceX(piece) {
  return rectFor(piece.location).x
}

function pieceY(piece) {
  return rectFor(piece.location).y
}

function findPiece(pieceId) {
  return pieces.find((p) => p.id === pieceId)
}

function findFreeTraySlot(excludingPieceId) {
  const occupied = new Set(
    pieces
      .filter((p) => p.location.type === 'tray' && p.id !== excludingPieceId)
      .map((p) => p.location.index)
  )
  for (let i = 0; i < TOTAL; i++) {
    if (!occupied.has(i)) return i
  }
  return 0
}

function handleDragEnd({ pieceId, clientX, clientY }) {
  const piece = findPiece(pieceId)
  if (!piece) return

  const stageRect = stageEl.value.getBoundingClientRect()
  const dropX = clientX - stageRect.left
  const dropY = clientY - stageRect.top
  const threshold = cellSize.value * 0.6

  let nearestIndex = -1
  let nearestDist = Infinity
  boardRects.value.forEach((rect, index) => {
    const centerX = rect.x + cellSize.value / 2
    const centerY = rect.y + cellSize.value / 2
    const dist = Math.hypot(dropX - centerX, dropY - centerY)
    if (dist < nearestDist) {
      nearestDist = dist
      nearestIndex = index
    }
  })

  if (nearestIndex === -1 || nearestDist > threshold) {
    return
  }

  const occupant = pieces.find(
    (p) => p.location.type === 'board' && p.location.index === nearestIndex && p.id !== pieceId
  )

  if (occupant) {
    const freeSlot = findFreeTraySlot(occupant.id)
    occupant.location = { type: 'tray', index: freeSlot }
  }

  piece.location = { type: 'board', index: nearestIndex }
}

const isComplete = computed(() =>
  pieces.every((p) => p.location.type === 'board' && p.location.index === p.id)
)

watch(isComplete, (complete) => {
  if (complete) emit('completado')
})
</script>

<style scoped>
.puzzle-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 16px;
}

.reference-thumb {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
  border: 2px solid var(--color-primary);
}

.puzzle-stage {
  position: relative;
  width: min(90vw, 360px);
}

.board,
.tray {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 4px;
  width: 100%;
  aspect-ratio: 1 / 1;
}

.tray {
  margin-top: 16px;
}

.board-cell,
.tray-slot {
  border: 2px dashed var(--color-primary);
  border-radius: 6px;
  background: var(--color-cream);
}
</style>
