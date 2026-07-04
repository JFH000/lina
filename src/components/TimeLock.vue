<template>
  <div class="time-lock">
    <p class="lock-message script">
      Tu mensaje se abrirá a las 6:00 PM de hoy...
    </p>
    <p class="lock-submessage">Vuelve un poco más tarde 💕</p>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { unlockAt } from "../content.js";

const emit = defineEmits(["desbloqueado"]);

let intervalId = null;

function checkUnlock() {
  if (Date.now() >= unlockAt) {
    if (intervalId) clearInterval(intervalId);
    emit("desbloqueado");
  }
}

onMounted(() => {
  checkUnlock();
  intervalId = setInterval(checkUnlock, 1000);
});

onBeforeUnmount(() => {
  if (intervalId) clearInterval(intervalId);
});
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
