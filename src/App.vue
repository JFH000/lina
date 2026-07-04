<template>
  <WelcomeScreen @abrir="() => console.log('abrir!')" />
</template>

<script setup>
import WelcomeScreen from './components/WelcomeScreen.vue'
</script>
