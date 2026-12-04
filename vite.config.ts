import tailwind from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { vi } from './src/ui/vi.ts'

const staticText = {
  SITE_NAME: vi.common.brand,
  SITE_DESCRIPTION: vi.app.description,
  SITE_NO_SCRIPT: vi.app.noScript,
}
const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' } as const

export default defineConfig({
  base: './',
  plugins: [tailwind(), {
    name: 'site-text',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/%(SITE_NAME|SITE_DESCRIPTION|SITE_NO_SCRIPT)%/g, (_, key: keyof typeof staticText) =>
          staticText[key].replace(/[&<>"]/g, (character: keyof typeof htmlEntities) => htmlEntities[character]))
      },
    },
  }],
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
