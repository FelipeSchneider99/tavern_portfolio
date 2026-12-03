import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { tavernCompression } from './build/tavernCompression.ts'

export default defineConfig({
  base: './',
  plugins: [react(), tavernCompression()],
  resolve: {
    alias: {
      '@dimforge/rapier3d-compat': fileURLToPath(new URL('./src/systems/rapierWasm.ts', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['@react-three/rapier', '@dimforge/rapier3d'],
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /\/three\/build\/three\.core\.js$/, priority: 30 },
            { name: 'three-renderer', test: /\/three\/build\/three\.module\.js$/, priority: 20 },
            { name: 'react-dom', test: /\/node_modules\/react-dom\//, priority: 10 },
          ],
        },
      },
    },
  },
})
