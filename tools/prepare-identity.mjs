// Run from the repository root after changing the site record. Crawlers receive complete HTML.
import {readFile, writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {areas,estimate,swatches,words} from '../study/copy.mjs'
import {designTokens} from '../study/design.mjs'
import {project} from '../study/matrix.mjs'
import {symbolIcon} from '../study/face-symbols.mjs'
import {tours} from '../study/guide-words.mjs'
import {methods, methodText} from '../study/methods.mjs'
import {site} from '../study/identity.mjs'
import {isOffsite} from '../study/offsite.mjs'
import {staticFieldReading} from '../study/engineering/static.mjs'

const asset = name => new URL(name,site.origin).href
const image = await readFile(new URL('../study/' + site.image,import.meta.url))
const preview = asset(site.image) + '?v=' + createHash('sha256').update(image).digest('hex').slice(0,12)
const attr = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const {x,y,cells} = project(areas.use)
const outcomeText = cell => attr(areas.use.choices[cell.id][1])
const choiceNote = cell => `<section id="choice-${cell.id}"><h3>${attr(cell.title)}</h3><p>${outcomeText(cell)}</p></section>`

// Project only the visible planes. Native radios stay usable through a slow start or with scripts off.
function firstMatrix() {
  const paint = (area, cell) => swatches[Object.keys(area.choices).indexOf(cell.id)]
  const cost = words.perMonth(estimate({rate:100, pace:20, monthly:10000}).total)
  const front = cell => {
    const review = cell.id === 'review'
    return `<div class="plane front exterior active">
                    <label class="sticker tile ${paint(areas.use,cell)}${cell.title.length>15?' long':''}">
                      <input type="radio" name="first-choice" value="${cell.id}" aria-label="${attr(cell.title)}" aria-describedby="conditions-${cell.id} hint-${cell.id}"${review?' checked':''}>
                      ${symbolIcon('outcome-'+cell.id,'piece-symbol')}
                      <span class="face-title"><strong>${attr(cell.title)}</strong></span><span class="amount">${review?cost:''}</span>
                    </label>
                  </div>`
  }
  const side = (dir,area,index,caption) => {
    const tone = paint(area,project(area).cells[index])
    return `<div class="plane ${dir} exterior ${tone}" aria-hidden="true">${caption?`<span class="edge-word">${attr(area.short)}</span>`:''}</div>`
  }
  // Keep the resting camera, piece centres and paint order in step with mountSolid.
  const pieces = [1,-1].flatMap(z => cells.map((cell,i) => {
    const u = i%2 ? 1 : -1, v = i<2 ? -1 : 1
    const planes = [
      z===1 && front(cell),
      u===1 && side('right',areas.model,(v+1)+(1-z)/2,v===-1 && z===1),
      v===-1 && side('top',areas.eval,(z+1)+(u+1)/2,u===1 && z===1)
    ].filter(Boolean)
    if (!planes.length) return ''
    const position = [u,v,z].map(value=>`calc(var(--size) * ${value/4})`).join(',')
    return `<div class="cubie${z===1?' fore':''}" style="z-index:${4+2*z+u+(1-v)/2}">
                <div class="block" style="--offset:translate3d(${position})">
                  ${planes.join('\n                  ')}
                </div>
              </div>`
  })).filter(Boolean)
  const answers = cells.map(cell =>
    `<div data-reading="${cell.id}">
            <small>${attr(words.select)}</small>
            <h3>${attr(cell.title)}</h3>
            <div class="conditions" id="conditions-${cell.id}">${attr(cell.conditions)}</div>
            <p id="hint-${cell.id}">${outcomeText(cell)}</p>${cell.id==='review'?'\n            <p>Checking 10,000 replies at 20 per paid hour takes about 500 hours a month.</p>':''}
            <a href="learn.html#choice-${cell.id}">Compare all four choices</a>
          </div>`)
  const axis = (name,a) => `<div class="entry-axis" data-do="${name}"><i class="direction">${name==='rows'?'Rows · ↓':'Columns · →'}</i><strong>${attr(a.label)}</strong><span class="first">${attr(a.endpoints[0][1])}</span><span>${attr(a.endpoints[1][1])}</span></div>`
  return `<!-- Initial matrix -->
    <section id="first-matrix" aria-labelledby="first-question">
      <div class="navigator"><strong>${attr(areas.use.short)}</strong></div>
      <div class="field">
        <div class="mast">
          <div class="topic">${attr(areas.use.label)}</div>
          <h2 id="first-question">${attr(areas.use.prompt)}</h2>
        </div>
        <div class="world">
          <div class="grips">Choose a square</div>
          <div class="map">
            <div class="orbit" aria-hidden="true"></div>
            <div class="rig solid entry-grid" role="radiogroup" aria-labelledby="first-question">
              ${pieces.join('\n              ')}
            </div>
            <div class="rails">${axis('rows',y)}${axis('cols',x)}</div>
          </div>
        </div>
        <aside class="entry-notes">
          ${answers.join('\n          ')}
          <button type="button" data-retry hidden>Try the 3D view again</button>
        </aside>
      </div>
    </section>
    <!-- End initial matrix -->`
}


for (const [file, page] of Object.entries(site.pages)) {
  const url = asset(page.path)
  const og = {
    type:'website',site_name:site.studio,title:page.title,description:page.description,
    url,image:preview,'image:type':'image/png','image:width':'1200',
    'image:height':'630','image:alt':site.imageAlt
  }
  const twitter = {card:'summary_large_image',title:page.title,description:page.description,
    image:og.image,'image:alt':og['image:alt']}
  const head = [
    '<!-- Site identity -->',
    '<title>' + attr(page.title) + '</title>',
    '<meta name="description" content="' + attr(page.description) + '">',
    '<meta name="application-name" content="' + attr(site.title) + '">',
    '<meta name="color-scheme" content="light dark">',
    '<meta name="theme-color" content="#0a1120">',
    '<link rel="canonical" href="' + attr(url) + '">',
    '<link rel="describedby" href="llms.txt" type="text/plain">',
    '<link rel="icon" href="icon-48.png" type="image/png" sizes="48x48">',
    '<link rel="icon" href="icon.svg" type="image/svg+xml" sizes="any">',
    '<link rel="apple-touch-icon" href="apple-touch-icon.png" sizes="180x180">',
    ...Object.entries(og).map(([key,value]) => '<meta property="og:' + key + '" content="' + attr(value) + '">'),
    ...Object.entries(twitter).map(([key,value]) => '<meta name="twitter:' + key + '" content="' + attr(value) + '">'),
    '<!-- End site identity -->'
  ].join('\n  ')
  const target = new URL('../study/' + file,import.meta.url)
  const html = await readFile(target,'utf8')
  const section = /<!-- Site identity -->[\s\S]*?<!-- End site identity -->/
  if (!section.test(html)) throw new Error('Restore the site identity markers in ' + file)
  let output = html.replace(section,()=>head)
  const footer = /<footer id="credit">.*?<\/footer>/
  if (!footer.test(output)) throw new Error('Restore the footer in ' + file)
  const credits = [site.creator,site.collaboration,site.copyright].map(line=>'<span>' + attr(line) + '</span>')
  if (file === 'index.html') credits.push('<a href="learn.html">' + attr(words.learn) + '</a>')
  credits.push('<a href="' + attr(site.docs.url) + '">' + attr(site.docs.label) + '</a>')
  const links = site.portfolio.map(([name,url])=>'<a href="' + attr(url) + '">' + attr(name) + '</a>')
  credits.push('<nav aria-label="Related sites">' + links.join(' ') + '</nav>')
  output = output.replace(footer,()=>'<footer id="credit">' + credits.join(' ') + '</footer>')
    .replace(/<h1 class="brand" data-site-name>.*?<\/h1>/,()=>'<h1 class="brand" data-site-name><b aria-hidden="true"></b><span><small>' + attr(site.studio) + '</small> ' + attr(site.product) + '</span></h1>')
    .replace(/<a href="\.\/" data-site-name>.*?<\/a>/,()=>'<a href="./" data-site-name>' + attr(site.title) + '</a>')
  if (file === 'index.html') {
    const tokens = Object.entries(designTokens('dark')).map(([name,value])=>'--'+name+':'+value).join(';')
    output = output.replace(/\/\* Initial design \*\/[\s\S]*?\/\* End initial design \*\//,
      ()=>'/* Initial design */\n    #decision-stage:not([data-theme]) {' + tokens + '}\n    /* End initial design */')
      .replace(/<div class="tools" inert>.*?<\/div>/,()=>'<div class="tools" inert>' +
        '<button type="button" data-do="guide" aria-expanded="false">' + attr(words.guide) + '</button>' +
        '<button type="button" data-do="present" class="primary">' + attr(words.present) + '</button></div>')
      .replace(/<!-- Initial matrix -->[\s\S]*?<!-- End initial matrix -->/,firstMatrix)
  }
  if (file === 'learn.html') {
    const questions = tours.map(t=>'<a href="./?view=guide&amp;question='+encodeURIComponent(t.id)+'">'+attr(t.question)+'</a>')
    output = output.replace(/<!-- Guide links -->[\s\S]*?<!-- End guide links -->/,
      ()=>['<!-- Guide links -->',...questions,'<!-- End guide links -->'].join('\n      '))
    output = output.replace(/<!-- Choice notes -->[\s\S]*?<!-- End choice notes -->/,
      ()=>['<!-- Choice notes -->','<h2>How do the choices differ?</h2>',...cells.map(choiceNote),'<!-- End choice notes -->'].join('\n    '))
    const readings = /<!-- Method readings -->[\s\S]*?<!-- End method readings -->/
    if (!readings.test(output)) throw new Error('Restore the method reading markers in ' + file)
    const content = Object.keys(methods).map(id => {
      const text = methodText(id,false).replace(/<h3>.*?<\/h3>/,'').replaceAll('h4>','h3>')
      return '<details id="method-' + id + '"><summary>' + methods[id].name + '</summary>' + text + '</details>'
    })
    output = output.replace(readings,()=>['<!-- Method readings -->',...content,'<!-- End method readings -->'].join('\n    '))
    output = output.replace(/<!-- Field examples -->[\s\S]*?<!-- End field examples -->/,
      ()=>'<!-- Field examples -->\n'+staticFieldReading()+'\n<!-- End field examples -->')
  }
  // Learning and no-script pages carry the same link cues before JavaScript loads.
  output = output.replace(/<a\s+([^>]*?)href="([^"]*)"([^>]*)>/gi,(_,before,href,after)=>{
    const attrs=(before+'href="'+href+'"'+after).replace(/\s+data-offsite\b/g,'')
    return '<a '+attrs+(isOffsite(href,url) ? ' data-offsite' : '')+'>'
  })
  await writeFile(target,output)
}
await writeFile(new URL('../study/llms.txt',import.meta.url),
  '# ' + site.title + '\n\n> ' + site.description + '\n\n- [Explore a decision](' + site.origin +
  ')\n- [Engineering guide, decision matrix and glossary](' + asset(site.pages['learn.html'].path) +
  ')\n- [' + site.docs.label + '](' + site.docs.url + ')\n')
