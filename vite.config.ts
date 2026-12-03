import tailwind from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [tailwind()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'dependencies', test: /[/\\]node_modules[/\\]/ },
            { name: 'foundation', test: /[/\\]curriculum[/\\]foundation[/\\]/ },
            { name: 'kotlin-core', test: /[/\\]curriculum[/\\]fresher[/\\]/ },
            { name: 'junior', test: /[/\\]curriculum[/\\]junior[/\\]/ },
            { name: 'middle', test: /[/\\]curriculum[/\\]middle[/\\]/ },
            { name: 'senior', test: /[/\\]curriculum[/\\]senior[/\\]/ },
            { name: 'staff', test: /[/\\]curriculum[/\\]staff[/\\]/ },
            { name: 'expert', test: /[/\\]curriculum[/\\]expert[/\\]/ },
          ],
        },
      },
    },
  },
})
