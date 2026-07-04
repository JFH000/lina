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
