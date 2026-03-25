/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './test/setup.js',
    css: true,
    include: ['test/**/*.test.{js,jsx,ts,tsx}'],
    exclude: ['.claude/**', 'node_modules/**'],
  },
})
