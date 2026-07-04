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
