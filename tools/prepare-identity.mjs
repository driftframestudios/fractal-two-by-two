// Run from the repository root after changing the site record. Crawlers receive complete HTML.
import {readFile, writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {areas,swatches,words} from '../study/copy.mjs'
import {designTokens} from '../study/design.mjs'
import {project} from '../study/matrix.mjs'
import {symbolIcon} from '../study/face-symbols.mjs'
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

// Native radios keep the example usable while the scene arrives, including with scripts disabled.
function firstMatrix() {
  const choices = cells.map(cell => {
    const tone = swatches[Object.keys(areas.use.choices).indexOf(cell.id)]
    return `<label class="${tone}">
          <input type="radio" name="first-choice" value="${cell.id}" aria-describedby="hint-${cell.id}"${cell.id==='review'?' checked':''}>
          ${symbolIcon('outcome-'+cell.id,'entry-symbol')}<strong>${attr(cell.title)}</strong>
        </label>`
  })
  const answers = cells.map(cell =>
    `<div data-reading="${cell.id}">
          <h3>${attr(cell.title)}</h3>
          <p id="hint-${cell.id}"><span class="visually">${attr(cell.conditions)}. </span>${outcomeText(cell)}</p>${cell.id==='review'?'\n          <p>Checking 10,000 replies at 20 per paid hour takes about 500 hours a month.</p>':''}
          <a href="learn.html#choice-${cell.id}">Compare all four choices</a>
        </div>`)
  const axis = a => `<strong>${attr(a.label)}</strong><span>${attr(a.endpoints[0][1])}</span><span>${attr(a.endpoints[1][1])}</span>`
  return `<!-- Initial matrix -->
    <section id="first-matrix" aria-labelledby="first-question">
      <div class="entry-intro">
        <p>${attr(areas.use.label)}</p>
        <h2 id="first-question">${attr(areas.use.prompt)}</h2>
      </div>
      <div class="entry-grid" role="radiogroup" aria-labelledby="first-question">
        <div class="entry-columns">${axis(x)}</div>
        <div class="entry-rows">${axis(y)}</div>
        ${choices.join('\n        ')}
      </div>
      <div class="entry-notes">
        ${answers.join('\n        ')}
        <button type="button" data-retry hidden>Try the 3D view again</button>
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
  const links = site.portfolio.map(([name,url])=>'<a href="' + attr(url) + '">' + attr(name) + '</a>')
  credits.push('<nav aria-label="Related sites">' + links.join(' ') + '</nav>')
  output = output.replace(footer,()=>'<footer id="credit">' + credits.join(' ') + '</footer>')
    .replace(/<h1 class="brand" data-site-name>.*?<\/h1>/,()=>'<h1 class="brand" data-site-name><b aria-hidden="true"></b><span><small>' + attr(site.studio) + '</small> ' + attr(site.product) + '</span></h1>')
    .replace(/<a href="\.\/" data-site-name>.*?<\/a>/,()=>'<a href="./" data-site-name>' + attr(site.title) + '</a>')
  if (file === 'index.html') {
    const tokens = Object.entries(designTokens('dark')).map(([name,value])=>'--'+name+':'+value).join(';')
    output = output.replace(/\/\* Initial design \*\/[\s\S]*?\/\* End initial design \*\//,
      ()=>'/* Initial design */\n    #decision-stage:not([data-theme]) {' + tokens + '}\n    /* End initial design */')
      .replace(/<!-- Initial matrix -->[\s\S]*?<!-- End initial matrix -->/,firstMatrix)
  }
  if (file === 'learn.html') {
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
  ')\n- [Engineering guide, decision matrix and glossary](' + asset(site.pages['learn.html'].path) + ')\n')
