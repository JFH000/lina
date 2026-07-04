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
