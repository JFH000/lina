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
