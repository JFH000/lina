import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import apiLocal from './dev/api-local.js'

const pagina = (archivo) => fileURLToPath(new URL(archivo, import.meta.url))

export default defineConfig({
  plugins: [vue(), apiLocal()],
  build: {
    rollupOptions: {
      input: {
        main: pagina('./index.html'),
        cupons: pagina('./cupons.html'),
        admin: pagina('./admin.html'),
      },
    },
  },
})
