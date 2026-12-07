import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {defineConfig} from 'vite'

const repo = fileURLToPath(new URL('.', import.meta.url))
const study = resolve(repo, 'study')
const publicFiles = ['adjustable-2x2-preview.png', 'llms.txt', 'robots.txt']
const optionalEntries = new Set(['guide', 'tools'])

export default defineConfig(({command}) => ({
  root: study,
  base: '/',
  publicDir: false,
  appType: 'mpa',
  server: {fs: {allow: [repo]}},
  build: {
    outDir: resolve(repo, 'dist'),
    manifest: 'bundle-manifest.json',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rollupOptions: {
      preserveEntrySignatures: 'exports-only',
      input: {
        index: resolve(study, 'index.html'),
        learn: resolve(study, 'learn.html'),
        guide: resolve(study, 'guide.mjs'),
        tools: resolve(repo, 'src/production/tools.tsx')
      },
      output: {
        entryFileNames: chunk => optionalEntries.has(chunk.name) ? 'assets/[name].js' : 'assets/[name]-[hash].js'
      }
    }
  },
  plugins: [{
    name: 'production-cube',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        if (context.filename !== resolve(study, 'index.html')) return html
        const boot = command === 'serve' ? '/@fs' + resolve(repo, 'src/production/main.tsx') : '../src/production/main.tsx'
        const guide = command === 'serve' ? '/guide.mjs' : '/assets/guide.js'
        const tools = command === 'serve' ? '/@fs' + resolve(repo, 'src/production/tools.tsx') : '/assets/tools.js'
        return html
          .replace('<main id="decision-stage">', '<main id="decision-stage" data-guide-module="' + guide + '" data-tool-module="' + tools + '">')
          .replace('<link rel="modulepreload" href="scene.mjs">', '')
          .replace(/<script type="module">[\s\S]*?<\/script>/, '<script type="module" src="' + boot + '"></script>')
      }
    },
    generateBundle() {
      for (const fileName of publicFiles) {
        this.emitFile({type: 'asset', fileName, source: readFileSync(resolve(study, fileName))})
      }
    }
  }]
}))
