import {copyFileSync, mkdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync} from 'node:fs'
import {dirname, relative, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Marked, Renderer} from 'marked'
import {groups} from './articles.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const out = resolve(root, '.cache/pages')
const repo = 'https://github.com/driftframestudios/fractal-two-by-two'
const revision = process.env.DOCS_REVISION || process.env.GITHUB_SHA || 'main'
if (revision !== 'main' && !/^[a-f0-9]{40,64}$/.test(revision)) throw Error('Use a full commit ID')
const base = new URL(process.env.PAGES_URL || 'https://driftframestudios.org/')
if (!base.pathname.endsWith('/')) base.pathname += '/'
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const write = (path, body) => {
  mkdirSync(dirname(resolve(out,path)), {recursive:true})
  writeFileSync(resolve(out,path), body)
}
function source(path) {
  const file = resolve(root,path)
  if (relative(root,file).startsWith('..') || realpathSync(file) !== file) throw Error('Invalid path: '+path)
  return file
}

const articles = new Map()
for (const [group, entries] of Object.entries(groups)) {
  for (const [slug, file, label, description] of entries) {
    const path = 'docs/'+file+'.md'
    const route = slug ? slug+'/' : ''
    if (articles.has(path) || [...articles.values()].some(a=>a.route===route)) throw Error('Duplicate article: '+path)
    const text = readFileSync(source(path),'utf8')
    const title = text.match(/^# (.+)$/m)?.[1]
    if (!title) throw Error('Missing title: '+path)
    articles.set(path,{path,route,title,group,label,description,text,ids:new Set()})
  }
}

const assets = new Map([
  ['docs/site/style.css','style.css'], ['docs/site/reading.js','reading.js'], ['study/icon.svg','icon.svg'],
  ['study/icon-48.png','icon-48.png'], ['study/apple-touch-icon.png','apple-touch-icon.png'],
  ['docs/images/separated-cube.png','separated-cube.png'],
  ['docs/performance/performance.v1.json','performance.v1.json'],
])
for (const name of ['bricolage','newsreader']) {
  for (const suffix of ['-latin.woff2','-OFL.txt']) assets.set('study/fonts/'+name+suffix,name+suffix)
}
for (const name of ['workspace','engineering','funding']) assets.set('docs/images/'+name+'.webp',name+'.webp')

const fragments = []
function render(article, prefix) {
  let heading
  const targets = new Map()
  const markdown = new Marked({
    renderer: {
      table(token) {
        return '<div class="scroll" tabindex="0" role="region" aria-labelledby="'+heading+'">'+Renderer.prototype.table.call(this,token)+'</div>'
      },
      html() { throw Error('Use Markdown in '+article.path) },
      heading({tokens, text, depth}) {
        const id = text.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,'').trim().replace(/\s+/g,'-')
        if (!id || article.ids.has(id)) throw Error('Ambiguous heading: '+text)
        heading = id
        article.ids.add(id)
        return '<h'+depth+' id="'+id+'">'+this.parser.parseInline(tokens)+'</h'+depth+'>\n'
      },
    },
    walkTokens(token) {
      if (!['link','image'].includes(token.type)) return
      const {href} = token
      if (token.type==='link' && /^https?:\/\//i.test(href)) {
        const url = new URL(href)
        if (url.username || url.password) throw Error('Credentials in URL')
        return
      }
      if (/^\/|[:\\?]/.test(href)) throw Error('Unexpected link in '+article.path+': '+href)
      const [file, id] = href.split('#')
      const path = file ? relative(root,source(resolve(root,dirname(article.path),decodeURIComponent(file)))) : article.path
      const other = articles.get(path)
      const hash = id ? '#'+id : ''
      if (token.type==='image' && (!assets.has(path) || !token.text)) throw Error('Check image and alt text: '+path)
      if (other) {
        if (id) fragments.push({article,other,id})
        token.href = prefix + other.route + hash
      } else if (assets.has(path)) token.href = prefix + assets.get(path) + hash
      else {
        const kind = statSync(source(path)).isDirectory() ? 'tree' : 'blob'
        token.href = repo+'/'+kind+'/'+revision+'/'+path+hash
      }
      targets.set(href,new URL(token.href,new URL(article.route,base)).href)
    },
  })
  const html = markdown.parse(article.text)
  // Preserve examples and code. Only Markdown destinations resolved above travel as absolute links.
  article.download = article.text.replace(/\]\(([^)]+)\)/g, (match,href) => targets.has(href) ? ']('+targets.get(href)+')' : match)
  return html
}

const preview = new URL('separated-cube.png',base).href
const previewAlt = 'Adjustable 2×2 developer docs and glossary. The separated cube shows who checks a decision and where rules apply.'
function icons(prefix) {
  return `<link rel="icon" type="image/png" sizes="48x48" href="${prefix}icon-48.png">
<link rel="icon" type="image/svg+xml" sizes="any" href="${prefix}icon.svg">
<link rel="apple-touch-icon" sizes="180x180" href="${prefix}apple-touch-icon.png">`
}

function page(a) {
  const prefix = a.route ? '../' : './'
  const canonical = new URL(a.route,base).href
  const nav = Object.entries(groups).map(([group,entries]) =>
    '<h2>'+group+'</h2>'+entries.map(([slug,,label])=>{
      const route = slug ? slug+'/' : ''
      return '<a href="'+prefix+route+'"'+(a.route===route?' aria-current="page"':'')+'>'+escape(label)+'</a>'
    }).join('')).join('')
  const title = escape(a.title+' · Driftframe Studios')
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${escape(a.description)}">
<link rel="canonical" href="${canonical}"><meta property="og:title" content="${title}">
<meta property="og:url" content="${canonical}"><meta property="og:type" content="${a.route ? 'article' : 'website'}">
<meta property="og:site_name" content="Driftframe Studios"><meta property="og:description" content="${escape(a.description)}">
<meta property="og:image" content="${preview}"><meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${previewAlt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${escape(a.description)}">
<meta name="twitter:image" content="${preview}"><meta name="twitter:image:alt" content="${previewAlt}">
${icons(prefix)}
<link rel="describedby" type="text/plain" href="${prefix}llms.txt">
<link rel="stylesheet" href="${prefix}style.css"><script src="${prefix}reading.js"></script>
</head><body><a class="skip" href="#article">Skip to article</a>
<header><a class="brand" href="${prefix}"><img width="40" height="40" src="${prefix}icon.svg" alt=""><span>Adjustable 2×2<small>Driftframe Studios</small></span></a>
<div role="group" aria-label="Appearance" hidden><button data-mode="dark">Dark</button><button data-mode="light">Light</button><button data-mode="contrast">High contrast</button></div>
<a href="https://driftframestudios.com/">Open the app <span aria-hidden="true">↗</span></a></header>
<div class="layout"><nav aria-label="Documentation"><details open><summary>Documentation</summary>${nav}</details></nav>
<main id="article" tabindex="-1"><div class="context">${a.group} / Adjustable 2×2</div>
${render(a,prefix)}
<footer><a href="${repo}/blob/${revision}/${a.path}">Article source</a>
<a href="${prefix}llms.txt">Documentation index</a><a href="${prefix}llms-full.txt">Full text</a>
<a href="${repo}">GitHub ↗</a></footer></main></div></body></html>`
}

rmSync(out,{recursive:true,force:true})
write('.nojekyll','')
for (const a of articles.values()) write(a.route+'index.html',page(a))
// The repository entry uses the same source paths and images as the site.
render({path:'README.md',text:readFileSync(source('README.md'),'utf8'),ids:new Set()},'./')
for (const {article,other,id} of fragments) {
  if (!other.ids.has(id)) throw Error(article.path+' points to missing heading '+other.path+'#'+id)
}
for (const [from,to] of assets) copyFileSync(source(from),resolve(out,to))
const list = [...articles.values()]
write('llms.txt','# Adjustable 2×2\n\n'+list.map(a=>'- ['+a.title+']('+new URL(a.route,base).href+') — '+a.description).join('\n')+'\n\n[Full text]('+new URL('llms-full.txt',base).href+')\n')
write('llms-full.txt',list.map(a=>a.download.trim()+'\n\nSource: '+repo+'/blob/'+revision+'/'+a.path+'\n').join('\n---\n\n'))
write('404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page unavailable</title>'+icons(base.href)+'<h1>Page unavailable</h1><a href="'+base.href+'">Open the Adjustable 2×2 knowledge base</a></html>')
console.log('Built '+base.href+' in '+out)
