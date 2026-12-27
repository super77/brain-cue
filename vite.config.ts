import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the project under /brain-cue/, so base must match the repo name.
export default defineConfig({
  plugins: [react()],
  base: '/brain-cue/',
})
