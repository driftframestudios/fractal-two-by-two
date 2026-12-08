import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {defineConfig} from 'vite'
import {guideAssets} from './src/field/guide-assets'

const repo = fileURLToPath(new URL('.', import.meta.url))
const study = resolve(repo, 'study')
// The opening matrix needs its layout immediately. Load the control styles with the interactive cube.
const controls = ['rack.css', 'guide.css', 'guide-camera.css']
const publicFiles = ['adjustable-2x2-preview.png', 'llms.txt', 'robots.txt']
const optionalEntries = {
  guide: resolve(study, 'guide.mjs'),
  tools: resolve(repo, 'src/production/tools.tsx')
}

export default defineConfig(({command}) => ({
  root: study,
  base: '/',
  publicDir: false,
  appType: 'mpa',
  server: {fs: {allow: [repo]}},
  // Discover the JSX runtime before the first lazy panel opens, so Vite keeps a single React instance.
  optimizeDeps: {include: ['react', 'react-dom/client', 'react/jsx-dev-runtime']},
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
        ...optionalEntries
      }
    }
  },
  plugins: [guideAssets(), {
    name: 'production-cube',
    transform(source, id) {
      if (id === resolve(study, 'scene.mjs')) {
        return controls.map(file => `import './${file}'`).join('\n') + '\n' + source
      }
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        if (context.filename !== resolve(study, 'index.html')) return html
        const boot = command === 'serve' ? '/@fs' + resolve(repo, 'src/production/main.tsx') : '../src/production/main.tsx'
        for (const file of controls) html = html.replace(`<link rel="stylesheet" href="${file}">`, '')
        return html
          .replace('<link rel="modulepreload" href="scene.mjs">', '')
          .replace(/<script type="module">[\s\S]*?<\/script>/, '<script type="module" src="' + boot + '"></script>')
      }
    },
    generateBundle() {
      for (const fileName of publicFiles) {
        this.emitFile({type: 'asset', fileName, source: readFileSync(resolve(study, fileName))})
      }
    }
  }, {
    name: 'cube-optional-entries',
    transformIndexHtml(html, {filename, bundle}) {
      if (filename !== resolve(study, 'index.html')) return html
      // The host caches JavaScript for weeks. Resolve the final filenames after Vite hashes their imports.
      function entry(name: keyof typeof optionalEntries) {
        if (command === 'serve') return name === 'guide' ? '/guide.mjs' : '/@fs' + optionalEntries.tools
        const chunk = Object.values(bundle ?? {}).find(item =>
          item.type === 'chunk' && item.isEntry && item.name === name)
        if (!chunk) throw new Error('Missing production entry for ' + name)
        return '/' + chunk.fileName
      }
      // Keep Vite’s cascade and hashed font URLs. The first choice can paint without a stylesheet round trip.
      if (bundle) html = html.replace(/<link rel="stylesheet" crossorigin href="\/(assets\/[^"]+\.css)">/g, (_, path) => {
        const css = bundle[path]
        if (css?.type !== 'asset') throw new Error('Missing opening styles for ' + path)
        return '<style>' + Buffer.from(css.source).toString('utf8') + '</style>'
      })
      return html.replace('<main id="decision-stage">',
        `<main id="decision-stage" data-guide-module="${entry('guide')}" data-tool-module="${entry('tools')}">`)
    }
  }]
}))
