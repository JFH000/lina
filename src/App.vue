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
