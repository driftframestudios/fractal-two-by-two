import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'

const media = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2'
}
const rootFiles = new Set(['index.html', 'learn.html', 'robots.txt', 'llms.txt', 'adjustable-2x2-preview.png', 'bundle-manifest.json'])
const bundled = /^assets\/[A-Za-z0-9_-]+\.(?:css|js|png|svg|txt|woff2)$/

function scriptPolicy(home) {
  const hashes = [...home.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map(([,source]) => "'sha256-" + createHash('sha256').update(source).digest('base64') + "'")
  return [
    "default-src 'self'",
    ["script-src 'self'", ...hashes].join(' '),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'"
  ].join('; ')
}

export async function staticSite(root, release) {
  let home
  try {home = await readFile(new URL('index.html',root),'utf8')}
  catch (error) {throw new Error('Run npm run build before npm start.',{cause:error})}
  const policy = scriptPolicy(home)
  return async (pathname,request,response) => {
    if (!['GET','HEAD'].includes(request.method)) {
      response.writeHead(405,{Allow:'GET, HEAD'}).end()
      return
    }

    const file = pathname === '/' ? 'index.html' : pathname.slice(1)
    if (!rootFiles.has(file) && !bundled.test(file) && file !== 'release.json') {
      response.writeHead(404).end()
      return
    }
    try {
      const body = file === 'index.html' ? home :
        file === 'release.json' ? JSON.stringify(release) :
        await readFile(new URL(file,root))
      const immutable = bundled.test(file) && /-[\w-]{8}\.[^.]+$/.test(file)
      response.writeHead(200,{
        'Content-Type': media[extname(file)],
        'Cache-Control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
        'Content-Security-Policy': policy,
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'X-Content-Type-Options': 'nosniff'
      }).end(request.method === 'HEAD' ? undefined : body)
    } catch (error) {
      response.writeHead(error.code === 'ENOENT' ? 404 : 500).end()
    }
  }
}
