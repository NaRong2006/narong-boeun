import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-renderer', test: /three[\\/]build[\\/]three\.module/ },
            { name: 'three-core', priority: 10, test: /three[\\/]build[\\/]three\.core/ },
          ],
        },
      },
    },
  },
})
