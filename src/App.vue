<template>
  <PuzzleBoard image-url="/foto.png" @completado="() => console.log('completado!')" />
</template>

<script setup>
import PuzzleBoard from './components/PuzzleBoard.vue'
</script>
