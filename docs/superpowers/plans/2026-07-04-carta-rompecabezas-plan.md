# Rompecabezas + Carta Digital — Plan de Implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir una SPA en Vue 3 + Vite donde la persona especial arma un rompecabezas de 3x3 de `foto.png` arrastrando piezas, y al completarlo se revela una carta (`carta.txt`) con tipografía elegante, música de fondo y animaciones cálidas.

**Architecture:** App de una sola pantalla (`App.vue`) con una variable de estado `etapa` (`'bienvenida' | 'puzzle' | 'carta'`) que decide qué componente mostrar, envuelta en un `<Transition>` de fundido. El rompecabezas usa una técnica de recorte de imagen vía CSS `background-position` (sin cortar archivos) y arrastre con la Pointer Events API nativa (funciona igual en mouse y touch).

**Tech Stack:** Vue 3, Vite, JavaScript plano (sin TypeScript, sin router, sin librerías de drag-and-drop), Google Fonts para tipografía, despliegue estático en Vercel.

## Global Constraints

- 100% frontend: sin backend, sin base de datos, sin autenticación.
- Sin Vue Router: la navegación entre pantallas es un solo `ref` de estado en `App.vue`.
- Rompecabezas de 3x3 (9 piezas), arrastrar y soltar implementado con Pointer Events nativa (no HTML5 Drag and Drop, por soporte de touch en móvil).
- Diseño mobile-first, responsive también a desktop.
- Sin framework de testing automatizado: verificación manual en cada tarea (Chrome DevTools, emulación móvil).
- El texto de la carta se importa directamente de `carta.txt` vía `?raw` de Vite — el usuario edita solo ese archivo, nunca el código.
- El audio de fondo debe estar en formato `.mp3` (convertido desde `.weba` u otro formato de origen) por compatibilidad con Safari/iOS.
- Música arranca únicamente al completar el rompecabezas (no antes).
- Despliegue estático en Vercel (`npm run build` + hosting gratuito).

---

## Task 1: Scaffolding del proyecto Vite + Vue 3

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `index.html`
- Create: `.gitignore`
- Create: `src/main.js`
- Create: `src/App.vue`
- Modify: mover `foto.png` (raíz) → `public/foto.png`

**Interfaces:**
- Produces: proyecto Vite ejecutable con `npm run dev`, montado en `#app`.

- [ ] **Step 1: Crear `package.json`**

```json
{
  "name": "carta-rompecabezas",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "vite": "^5.0.0"
  }
}
```

- [ ] **Step 2: Crear `vite.config.js`**

```js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
})
```

- [ ] **Step 3: Crear `.gitignore`**

```
node_modules
dist
```

- [ ] **Step 4: Crear `index.html`**

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Un regalo especial</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600&family=Dancing+Script:wght@600&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

- [ ] **Step 5: Crear `src/App.vue` (versión temporal de verificación)**

```vue
<template>
  <div style="padding: 24px">Hola</div>
</template>
```

- [ ] **Step 6: Crear `src/main.js`**

```js
import { createApp } from 'vue'
import App from './App.vue'

createApp(App).mount('#app')
```

- [ ] **Step 7: Mover `foto.png` a `public/`**

```bash
mkdir -p public
git mv foto.png public/foto.png
```

- [ ] **Step 8: Instalar dependencias**

Run: `npm install`
Expected: instala `vue`, `vite`, `@vitejs/plugin-vue` sin errores.

- [ ] **Step 9: Verificación manual**

Run: `npm run dev`
Expected: el terminal muestra una URL local (ej. `http://localhost:5173`). Abre esa URL en el navegador y confirma que se ve el texto "Hola". Deja este servidor corriendo — las siguientes tareas asumen que sigue activo con recarga en caliente.

- [ ] **Step 10: Commit**

```bash
git add package.json vite.config.js .gitignore index.html src/App.vue src/main.js public/foto.png
git commit -m "$(cat <<'EOF'
Scaffold Vite + Vue 3 project

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 2: Estilos globales — paleta cálida y tipografía

**Files:**
- Create: `src/style.css`
- Modify: `src/main.js`
- Modify: `src/App.vue`

**Interfaces:**
- Produces: variables CSS (`--color-bg`, `--color-cream`, `--color-primary`, `--color-primary-dark`, `--color-accent`, `--color-text`), clase utilitaria `.script`, clases de transición `.fade-*` reutilizadas por `LetterReveal.vue` (Tarea 7) y `App.vue` (Tarea 8).

- [ ] **Step 1: Crear `src/style.css`**

```css
:root {
  --color-bg: #fff5f7;
  --color-cream: #fff8f0;
  --color-primary: #f7b6c2;
  --color-primary-dark: #e88ba1;
  --color-accent: #d46a86;
  --color-text: #5a3d3d;
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  margin: 0;
  padding: 0;
  width: 100%;
  min-height: 100%;
}

body {
  background: var(--color-bg);
  color: var(--color-text);
  font-family: 'Cormorant Garamond', serif;
  font-size: 20px;
}

.script {
  font-family: 'Dancing Script', cursive;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.6s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
```

- [ ] **Step 2: Importar los estilos en `src/main.js`**

```js
import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

createApp(App).mount('#app')
```

- [ ] **Step 3: Verificación temporal en `src/App.vue`**

```vue
<template>
  <div style="padding: 24px">
    <p>Hola</p>
    <p class="script">Prueba script</p>
  </div>
</template>
```

- [ ] **Step 4: Verificación manual**

Con `npm run dev` corriendo, recarga el navegador. Expected: el texto "Hola" se ve en una tipografía serif elegante (Cormorant Garamond) y "Prueba script" se ve en una tipografía cursiva/caligráfica (Dancing Script) — distinta a la primera. El fondo de la página debe verse rosado pastel muy claro.

- [ ] **Step 5: Commit**

```bash
git add src/style.css src/main.js src/App.vue
git commit -m "$(cat <<'EOF'
Add warm color palette and Google Fonts typography

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 3: Módulo de contenido (`content.js`)

**Files:**
- Create: `src/content.js`
- Modify: `src/App.vue`

**Interfaces:**
- Consumes: `carta.txt` (raíz del proyecto, actualmente vacío).
- Produces: `export const welcomeMessage` (String), `export const festiveMessage` (String), `export const letterText` (String) — consumidos por `WelcomeScreen.vue` (Tarea 6) y `LetterReveal.vue` (Tarea 7).

- [ ] **Step 1: Crear `src/content.js`**

```js
import rawLetter from '../carta.txt?raw'

export const welcomeMessage = 'Tienes un regalo especial esperándote...'

export const festiveMessage = '¡Lo lograste! 💕'

const placeholderLetter = `Mi amor,

Todavía no he escrito esta carta, pero cuando lo haga, aquí vas a encontrar todo lo que quiero decirte.

Con todo mi cariño.`

export const letterText = rawLetter.trim().length > 0 ? rawLetter : placeholderLetter
```

- [ ] **Step 2: Verificación temporal en `src/App.vue`**

```vue
<template>
  <div style="padding: 24px">
    <p>{{ welcomeMessage }}</p>
    <p>{{ festiveMessage }}</p>
    <pre>{{ letterText }}</pre>
  </div>
</template>

<script setup>
import { welcomeMessage, festiveMessage, letterText } from './content.js'
</script>
```

- [ ] **Step 3: Verificación manual**

Con `npm run dev` corriendo, recarga el navegador. Expected: se ven los tres textos — el mensaje de bienvenida, el mensaje festivo, y el texto placeholder de la carta (ya que `carta.txt` está vacío). No debe haber errores en la consola relacionados con la importación `?raw`.

- [ ] **Step 4: Commit**

```bash
git add src/content.js src/App.vue
git commit -m "$(cat <<'EOF'
Add content module with carta.txt raw import and fallback text

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 4: Componente `PuzzlePiece.vue`

**Files:**
- Create: `src/components/PuzzlePiece.vue`
- Modify: `src/App.vue`

**Interfaces:**
- Props: `pieceId` (Number), `row` (Number), `col` (Number), `size` (Number, px), `x` (Number, px), `y` (Number, px), `imageUrl` (String).
- Emits: `dragend` con payload `{ pieceId: Number, clientX: Number, clientY: Number }`.
- Produces: pieza arrastrable individual, consumida por `PuzzleBoard.vue` en la Tarea 5.

- [ ] **Step 1: Crear `src/components/PuzzlePiece.vue`**

```vue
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
```

- [ ] **Step 2: Verificación temporal en `src/App.vue`**

```vue
<template>
  <div style="padding: 24px; position: relative; height: 300px">
    <PuzzlePiece
      :piece-id="0"
      :row="0"
      :col="0"
      :size="100"
      :x="50"
      :y="50"
      image-url="/foto.png"
      @dragend="(payload) => console.log('dragend', payload)"
    />
  </div>
</template>

<script setup>
import PuzzlePiece from './components/PuzzlePiece.vue'
</script>
```

- [ ] **Step 3: Verificación manual**

Con `npm run dev` corriendo, recarga el navegador. Expected: se ve un cuadrado de 100x100px mostrando la esquina superior izquierda de `foto.png`. Al arrastrarlo (mouse o touch, prueba con la emulación de dispositivo móvil en Chrome DevTools), la pieza debe seguir el puntero suavemente. Al soltar, la consola debe mostrar `dragend` con el `clientX`/`clientY` de donde soltaste.

- [ ] **Step 4: Commit**

```bash
git add src/components/PuzzlePiece.vue src/App.vue
git commit -m "$(cat <<'EOF'
Add draggable PuzzlePiece component using Pointer Events

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 5: Componente `PuzzleBoard.vue`

**Files:**
- Create: `src/components/PuzzleBoard.vue`
- Modify: `src/App.vue`

**Interfaces:**
- Consumes: `PuzzlePiece.vue` (props `pieceId`/`row`/`col`/`size`/`x`/`y`/`imageUrl`, evento `dragend`).
- Props: `imageUrl` (String).
- Emits: `completado` (sin payload).
- Produces: tablero completo de rompecabezas, consumido por `App.vue` en la Tarea 8.

- [ ] **Step 1: Crear `src/components/PuzzleBoard.vue`**

```vue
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
```

- [ ] **Step 2: Verificación temporal en `src/App.vue`**

```vue
<template>
  <PuzzleBoard image-url="/foto.png" @completado="() => console.log('completado!')" />
</template>

<script setup>
import PuzzleBoard from './components/PuzzleBoard.vue'
</script>
```

- [ ] **Step 3: Verificación manual**

Con `npm run dev` corriendo, recarga el navegador (usa la emulación de dispositivo móvil en Chrome DevTools, ya que es el dispositivo principal de uso). Expected:
- Se ve la miniatura de referencia completa arriba, el tablero 3x3 vacío (celdas punteadas), y las 9 piezas desordenadas en la bandeja de abajo.
- Al arrastrar una pieza de la bandeja hacia una celda del tablero, se "imanta" a esa celda al soltar cerca de ella.
- Si sueltas una pieza sobre una celda ya ocupada, la pieza que estaba ahí regresa a la bandeja (a un espacio libre) y la nueva ocupa su lugar.
- Si sueltas lejos de cualquier celda, la pieza vuelve suavemente a su posición anterior.
- Al colocar las 9 piezas en su celda correcta (formando la imagen completa), la consola muestra `completado!`.

- [ ] **Step 4: Commit**

```bash
git add src/components/PuzzleBoard.vue src/App.vue
git commit -m "$(cat <<'EOF'
Add PuzzleBoard with shuffle, snap-to-cell, and completion detection

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 6: Componente `WelcomeScreen.vue`

**Files:**
- Create: `src/components/WelcomeScreen.vue`
- Modify: `src/App.vue`

**Interfaces:**
- Consumes: `welcomeMessage` de `src/content.js`.
- Emits: `abrir` (sin payload).
- Produces: pantalla de bienvenida, consumida por `App.vue` en la Tarea 8.

- [ ] **Step 1: Crear `src/components/WelcomeScreen.vue`**

```vue
<template>
  <div class="welcome">
    <p class="welcome-message script">{{ welcomeMessage }}</p>
    <button class="open-button" @click="$emit('abrir')">Abrir</button>
  </div>
</template>

<script setup>
import { welcomeMessage } from '../content.js'

defineEmits(['abrir'])
</script>

<style scoped>
.welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  gap: 24px;
  padding: 24px;
  text-align: center;
}

.welcome-message {
  font-size: 2rem;
  color: var(--color-accent);
  max-width: 320px;
}

.open-button {
  font-family: 'Cormorant Garamond', serif;
  font-size: 1.2rem;
  padding: 12px 32px;
  border: none;
  border-radius: 999px;
  background: var(--color-primary);
  color: white;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.open-button:active {
  background: var(--color-primary-dark);
}
</style>
```

- [ ] **Step 2: Verificación temporal en `src/App.vue`**

```vue
<template>
  <WelcomeScreen @abrir="() => console.log('abrir!')" />
</template>

<script setup>
import WelcomeScreen from './components/WelcomeScreen.vue'
</script>
```

- [ ] **Step 3: Verificación manual**

Con `npm run dev` corriendo, recarga el navegador. Expected: se ve el mensaje de bienvenida centrado en tipografía cursiva y un botón "Abrir" con el color rosado. Al hacer click, la consola muestra `abrir!`.

- [ ] **Step 4: Commit**

```bash
git add src/components/WelcomeScreen.vue src/App.vue
git commit -m "$(cat <<'EOF'
Add WelcomeScreen component

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 7: Componente `LetterReveal.vue`

**Files:**
- Create: `src/components/LetterReveal.vue`
- Create: `public/audio/` (carpeta vacía, el usuario agregará `cancion.mp3` luego)
- Modify: `src/App.vue`

**Interfaces:**
- Consumes: `festiveMessage`, `letterText` de `src/content.js`.
- Props: `imageUrl` (String).
- Produces: pantalla de revelación + carta, consumida por `App.vue` en la Tarea 8.

- [ ] **Step 1: Crear la carpeta de audio con un marcador para que git la rastree**

Git no rastrea carpetas vacías, así que se agrega un archivo `.gitkeep` para que la carpeta quede versionada hasta que el usuario coloque el mp3 real ahí.

```bash
mkdir -p public/audio
touch public/audio/.gitkeep
```

- [ ] **Step 2: Crear `src/components/LetterReveal.vue`**

```vue
<template>
  <div class="letter-reveal">
    <Transition name="fade" mode="out-in">
      <div v-if="phase === 'festive'" key="festive" class="festive">
        <img class="solved-photo" :src="imageUrl" alt="Foto armada" />
        <p class="festive-message script">{{ festiveMessage }}</p>
      </div>
      <div v-else key="letter" class="letter">
        <p class="letter-text">{{ letterText }}</p>
      </div>
    </Transition>
    <audio ref="audioEl" :src="audioSrc" preload="auto"></audio>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { festiveMessage, letterText } from '../content.js'

defineProps({
  imageUrl: { type: String, required: true },
})

const audioSrc = '/audio/cancion.mp3'
const audioEl = ref(null)
const phase = ref('festive')

onMounted(() => {
  if (audioEl.value) {
    audioEl.value.play().catch(() => {})
  }
  setTimeout(() => {
    phase.value = 'letter'
  }, 2200)
})
</script>

<style scoped>
.letter-reveal {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 24px;
}

.festive {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.solved-photo {
  width: min(70vw, 260px);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.festive-message {
  font-size: 2rem;
  color: var(--color-accent);
}

.letter {
  max-width: 480px;
  background: var(--color-cream);
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
}

.letter-text {
  white-space: pre-line;
  font-size: 1.4rem;
  line-height: 1.7;
  color: var(--color-text);
}
</style>
```

- [ ] **Step 3: Verificación temporal en `src/App.vue`**

```vue
<template>
  <LetterReveal image-url="/foto.png" />
</template>

<script setup>
import LetterReveal from './components/LetterReveal.vue'
</script>
```

- [ ] **Step 4: Verificación manual**

Con `npm run dev` corriendo, recarga el navegador. Expected: se ve la foto completa con el mensaje festivo durante ~2.2 segundos, luego un fundido hacia el texto placeholder de la carta con tipografía serif elegante. No debe haber errores bloqueantes en consola aunque `public/audio/cancion.mp3` no exista todavía (el error de `play()` se silencia).

- [ ] **Step 5: Commit**

```bash
git add src/components/LetterReveal.vue src/App.vue public/audio/.gitkeep
git commit -m "$(cat <<'EOF'
Add LetterReveal component with festive transition and letter fade-in

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 8: Integración final en `App.vue`

**Files:**
- Modify: `src/App.vue`

**Interfaces:**
- Consumes: `WelcomeScreen.vue` (evento `abrir`), `PuzzleBoard.vue` (prop `imageUrl`, evento `completado`), `LetterReveal.vue` (prop `imageUrl`).
- Produces: flujo completo bienvenida → rompecabezas → carta.

- [ ] **Step 1: Reescribir `src/App.vue` con el flujo completo**

```vue
<template>
  <Transition name="fade" mode="out-in">
    <WelcomeScreen v-if="etapa === 'bienvenida'" key="bienvenida" @abrir="etapa = 'puzzle'" />
    <PuzzleBoard
      v-else-if="etapa === 'puzzle'"
      key="puzzle"
      image-url="/foto.png"
      @completado="etapa = 'carta'"
    />
    <LetterReveal v-else key="carta" image-url="/foto.png" />
  </Transition>
</template>

<script setup>
import { ref } from 'vue'
import WelcomeScreen from './components/WelcomeScreen.vue'
import PuzzleBoard from './components/PuzzleBoard.vue'
import LetterReveal from './components/LetterReveal.vue'

const etapa = ref('bienvenida')
</script>
```

- [ ] **Step 2: Verificación manual del flujo completo**

Con `npm run dev` corriendo, recarga el navegador en modo de emulación móvil de Chrome DevTools. Expected, recorriendo todo el flujo de punta a punta:
1. Aparece la pantalla de bienvenida con el botón "Abrir".
2. Al presionar "Abrir", hace fundido hacia el rompecabezas.
3. Arma las 9 piezas arrastrándolas a sus celdas correctas.
4. Al completar la última pieza, hace fundido automáticamente hacia la pantalla de revelación (foto armada + mensaje festivo), y tras ~2.2s hace fundido hacia el texto de la carta.
5. No hay botón de "volver" en ningún punto — el recorrido es de un solo sentido.

- [ ] **Step 3: Commit**

```bash
git add src/App.vue
git commit -m "$(cat <<'EOF'
Wire full flow: welcome -> puzzle -> letter reveal

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 9: Build de producción, despliegue y QA final

**Files:**
- No se crean archivos nuevos de código; se valida el build y se documenta el checklist de assets pendientes.

**Interfaces:**
- N/A (tarea de verificación y despliegue).

- [ ] **Step 1: Verificar el build de producción**

Run: `npm run build`
Expected: termina sin errores y genera la carpeta `dist/`.

- [ ] **Step 2: Verificar el build con `preview`**

Run: `npm run preview`
Expected: sirve `dist/` en una URL local (ej. `http://localhost:4173`). Abre esa URL y repite el recorrido completo del Task 8 Step 2 (bienvenida → rompecabezas → carta) contra el build de producción, no solo contra el dev server — confirma que la importación `?raw` de `carta.txt` y las rutas de `/foto.png` y `/audio/cancion.mp3` siguen funcionando igual.

- [ ] **Step 3: Checklist de assets pendientes antes de la entrega real**

Antes de mandarle el link a la persona especial, reemplaza estos tres elementos (documentados también en el spec, `docs/superpowers/specs/2026-07-04-carta-rompecabezas-design.md`):
- `carta.txt` (raíz del proyecto): reemplazar con el texto real de la carta.
- `public/audio/cancion.mp3`: agregar el archivo de la canción convertido a `.mp3` (si la fuente es `.weba`, convertir antes, ej. `ffmpeg -i cancion.weba cancion.mp3`).
- `src/content.js`: ajustar `welcomeMessage` con el texto real de la pantalla de bienvenida.

- [ ] **Step 4: Desplegar a Vercel**

Run: `npx vercel --prod` (requiere iniciar sesión la primera vez con `npx vercel login`)
Expected: Vercel detecta automáticamente el framework Vite, construye el proyecto, y devuelve una URL pública tipo `https://<proyecto>.vercel.app`. Verifica esa URL en un celular real antes de compartirla con la persona especial.

- [ ] **Step 5: Commit final (si hubo cambios de configuración de Vercel)**

```bash
git status
```

Si Vercel generó un archivo `.vercel/` localmente, agrégalo a `.gitignore` (no debe commitearse):

```bash
echo ".vercel" >> .gitignore
git add .gitignore
git commit -m "$(cat <<'EOF'
Ignore local Vercel CLI directory

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 10: Pantalla de bloqueo por horario (añadida post-implementación, a pedido del usuario)

**Contexto:** el usuario pidió, tras completar las Tareas 1-9, que la página no pueda usarse antes de las 6:00 PM del día de hoy (2026-07-04, hora local del dispositivo de quien la abre). Después de esa hora, debe funcionar siempre con normalidad, sin ninguna restricción — no se necesita persistencia (localStorage, cookies, etc.), ya que una simple comparación contra una marca de tiempo fija es cierta para siempre una vez que esa hora ya pasó.

Si alguien tiene la pestaña abierta esperando antes de las 6:00 PM, la pantalla debe desbloquearse sola en cuanto llegue la hora, sin necesidad de recargar (confirmado con el usuario).

**Files:**
- Modify: `src/content.js` (agregar la constante `unlockAt`)
- Create: `src/components/TimeLock.vue`
- Modify: `src/App.vue` (agregar la etapa `'bloqueado'` como estado inicial condicional)

**Interfaces:**
- Consumes: `unlockAt` (Number, timestamp en ms) de `src/content.js`.
- Emits (`TimeLock.vue`): `desbloqueado` (sin payload).
- Produces: pantalla de bloqueo que precede a todo el flujo existente.

- [ ] **Step 1: Agregar `unlockAt` a `src/content.js`**

Agregar esta línea (sin quitar nada existente):

```js
export const unlockAt = new Date(2026, 6, 4, 18, 0, 0).getTime()
```

(Nota: mes `6` = julio, ya que `Date` usa meses de 0 a 11. Esto interpreta "6:00 PM" en la zona horaria local del dispositivo de quien abre el link.)

- [ ] **Step 2: Crear `src/components/TimeLock.vue`**

```vue
<template>
  <div class="time-lock">
    <p class="lock-message script">Tu regalo se abrirá a las 6:00 PM de hoy...</p>
    <p class="lock-submessage">Vuelve un poco más tarde 💕</p>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { unlockAt } from '../content.js'

const emit = defineEmits(['desbloqueado'])

let intervalId = null

function checkUnlock() {
  if (Date.now() >= unlockAt) {
    if (intervalId) clearInterval(intervalId)
    emit('desbloqueado')
  }
}

onMounted(() => {
  checkUnlock()
  intervalId = setInterval(checkUnlock, 1000)
})

onBeforeUnmount(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<style scoped>
.time-lock {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  gap: 16px;
  padding: 24px;
  text-align: center;
}

.lock-message {
  font-size: 1.8rem;
  color: var(--color-accent);
  max-width: 320px;
}

.lock-submessage {
  font-size: 1.1rem;
  color: var(--color-text);
}
</style>
```

- [ ] **Step 3: Modificar `src/App.vue` para agregar la etapa de bloqueo como estado inicial condicional**

```vue
<template>
  <Transition name="fade" mode="out-in">
    <TimeLock v-if="etapa === 'bloqueado'" key="bloqueado" @desbloqueado="etapa = 'bienvenida'" />
    <WelcomeScreen v-else-if="etapa === 'bienvenida'" key="bienvenida" @abrir="etapa = 'puzzle'" />
    <PuzzleBoard
      v-else-if="etapa === 'puzzle'"
      key="puzzle"
      image-url="/foto.png"
      @completado="etapa = 'carta'"
    />
    <LetterReveal v-else key="carta" image-url="/foto.png" />
  </Transition>
</template>

<script setup>
import { ref } from 'vue'
import { unlockAt } from './content.js'
import TimeLock from './components/TimeLock.vue'
import WelcomeScreen from './components/WelcomeScreen.vue'
import PuzzleBoard from './components/PuzzleBoard.vue'
import LetterReveal from './components/LetterReveal.vue'

const etapa = ref(Date.now() >= unlockAt ? 'bienvenida' : 'bloqueado')
</script>
```

Nota: la etapa inicial se calcula una sola vez al cargar el componente — si ya pasaron las 6:00 PM, arranca directo en `'bienvenida'` sin mostrar nunca la pantalla de bloqueo (ni un parpadeo).

- [ ] **Step 4: Verificación (ADAPTED — ver nota del controlador sobre Playwright con reloj simulado)**

Esta verificación requiere simular distintos momentos en el tiempo (antes y después de las 6:00 PM), algo que no se puede hacer con una simple build. El controlador realizará esta verificación con Playwright y su API de reloj simulado (`page.clock`), sin necesidad de esperar a que sea la hora real. Como implementador, haz lo siguiente:

1. Run `npm run build` — debe compilar sin errores.
2. Confirma por lectura estática que `App.vue` calcula `etapa` inicial usando `unlockAt` correctamente y que `TimeLock.vue` limpia su `setInterval` en `onBeforeUnmount` (evita fugas de memoria).
3. Indica explícitamente en tu reporte: "La verificación de los tres escenarios de horario (antes de las 6pm, justo al llegar la hora con auto-desbloqueo, y después de las 6pm) la hará el controlador con un reloj simulado en Playwright."

- [ ] **Step 5: Commit**

```bash
git add src/content.js src/components/TimeLock.vue src/App.vue
git commit -m "$(cat <<'EOF'
Add time-locked entry screen (unlocks automatically at 6pm today)

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```
