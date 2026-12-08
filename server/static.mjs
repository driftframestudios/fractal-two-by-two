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
const bundled = /^assets\/[A-Za-z0-9_-]+\.(?:css|js|json|png|svg|txt|woff2)$/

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
  // The host can compress the HTML. A weak validator works across those encodings.
  const homeTag = '"' + createHash('sha256').update(home).digest('base64url') + '"'
  // Only the explicit check loads the local timer. Ordinary visits keep the same HTML and script policy.
  let measured
  async function phonePage() {
    const fragment = await readFile(new URL('./phone-check.html',import.meta.url),'utf8')
    const build = /^[0-9a-f]{40,64}$/.test(release.revision) ? release.revision.slice(0,12) : 'local'
    const body = home.replace('</footer>',()=>fragment.replace('BUILD_ID',build)+'</footer>')
    return {body,policy:scriptPolicy(body)}
  }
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
      const check = request.url==='/?check=phone' ? (measured ??= await phonePage()) : undefined
      const body = file === 'index.html' ? check?.body ?? home :
        file === 'release.json' ? JSON.stringify(release) :
        await readFile(new URL(file,root))
      const immutable = bundled.test(file) && /-[\w-]{8,}\.[^.]+$/.test(file)
      const revalidate = file === 'index.html' && !check
      const unchanged = revalidate && request.headers['if-none-match']?.split(',').some(value =>
        value.trim() === '*' || value.trim().replace(/^W\//, '') === homeTag)
      response.writeHead(unchanged ? 304 : 200,{
        ...(revalidate && {ETag:'W/' + homeTag}),
        'Content-Type': media[extname(file)],
        'Cache-Control': check ? 'no-store' : immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
        'Content-Security-Policy': check?.policy ?? policy,
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'X-Content-Type-Options': 'nosniff'
      }).end(unchanged || request.method === 'HEAD' ? undefined : body)
    } catch (error) {
      response.writeHead(error.code === 'ENOENT' ? 404 : 500).end()
    }
  }
}
