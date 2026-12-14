import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  publicDir: false,
  resolve: {
    alias: { '~': fileURLToPath(new URL('.', import.meta.url)) },
    extensions: ['.mjs', '.js', '.ts', '.json', '.vue']
  },
  build: {
    // Preserve the deployed asset URL prefix and keep media outside the build.
    assetsDir: '_nuxt',
    manifest: true,
    target: 'es2020'
  }
})
