// Render the same labeled cube a visitor opens, with its artwork and local fonts.
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {site} from '../study/identity.mjs'
const require = createRequire(import.meta.url)
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core')
const root = new URL(process.argv[2] || 'http://127.0.0.1:8000/study/')
if (!['127.0.0.1','localhost'].includes(root.hostname)) throw new Error('Serve the study on loopback first.')
const asset = name => fileURLToPath(new URL('../study/' + name,import.meta.url))
const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
try {
  const page = await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1,reducedMotion:'reduce'})
  await page.goto(root.href)
  await page.waitForSelector('.active [data-square=review]')
  await page.addStyleTag({content:`
    #decision-stage > :not(.scene-book), #decision-stage .field > :not(.world,.cover),
    #decision-stage .grips { display:none }
    #decision-stage .field { height:630px; --size:363px; grid-template-columns:48% 52%; padding:0 58px }
    #decision-stage .cover { font-family:var(--display); max-width:490px }
    #decision-stage .cover h1 { margin:32px 0; font-size:92px; font-weight:740; line-height:.95; letter-spacing:-.045em }
    #decision-stage .cover h1 span { color:var(--tiffany); font-size:110px }
    #decision-stage .cover p { text-wrap:balance; font:550 37px/1.1 var(--display) }
    #decision-stage .cover div { display:flex; gap:14px; align-items:center; font-size:28px; font-weight:600 }
  `})
  await page.evaluate(async ({product,studio,question}) => {
    const hero = document.createElement('section')
    hero.className = 'cover'
    const [name,shape] = product.split(' ')
    hero.innerHTML = '<div><img src="icon.svg" width="52" height="52" alt="">' + studio + '</div>' +
      '<h1>' + name + '<br><span>' + shape + '</span></h1>' +
      '<p>' + question + '</p>'
    document.querySelector('.field').prepend(hero)
    await hero.querySelector('img').decode()
    await document.fonts.ready
  },site)
  await page.screenshot({path:asset(site.image)})
  await page.goto(new URL('icon.svg',root).href)
  for (const [name,size] of [['icon-48.png',48],['apple-touch-icon.png',180]]) {
    await page.setViewportSize({width:size,height:size})
    await page.evaluate(side => {
      const svg = document.documentElement
      svg.setAttribute('width',side)
      svg.setAttribute('height',side)
      svg.style.background = side === 180 ? '#0a1120' : 'transparent'
    },size)
    await page.screenshot({path:asset(name),omitBackground:true})
  }
} finally { await browser.close() }
