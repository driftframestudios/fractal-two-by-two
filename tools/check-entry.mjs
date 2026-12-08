import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

const origin = 'https://driftframestudios.com/'
const privateValue = 'workspace-draft-example'

async function metadata(page) {
  return page.evaluate(() => ({
    title: document.title,
    canonical: document.querySelector('link[rel=canonical]').href,
    url: document.querySelector('meta[property="og:url"]').content,
    description: document.querySelector('meta[name=description]').content,
    image: document.querySelector('meta[property="og:image"]').content,
    imageType: document.querySelector('meta[property="og:image:type"]').content,
    imageAlt: document.querySelector('meta[property="og:image:alt"]').content,
    width: +document.querySelector('meta[property="og:image:width"]').content,
    height: +document.querySelector('meta[property="og:image:height"]').content,
    card: document.querySelector('meta[name="twitter:card"]').content,
    cardImage: document.querySelector('meta[name="twitter:image"]').content,
    icons: [...document.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon]')]
      .map(icon => ({href:icon.href, type:icon.type || 'image/png', size:parseInt(icon.sizes.value,10)}))
  }))
}

async function requestAsset(page, url, mediaType) {
  const response = await page.request.get(String(url))
  assert.equal(response.status(),200,`Open ${url}`)
  assert.equal(response.headers()['content-type']?.split(';')[0],mediaType)
  return response.body()
}

function pngSize(bytes) {
  assert.equal(bytes.toString('ascii',1,4),'PNG')
  return [bytes.readUInt32BE(16),bytes.readUInt32BE(20)]
}

export async function checkStaticEntry(browser, url) {
  const scriptsOff = await browser.newPage({javaScriptEnabled:false})
  try {
    await scriptsOff.goto(url.href)
    await scriptsOff.getByRole('main').getByText(/10,000 replies at 20 per paid hour/).waitFor()
    await scriptsOff.getByRole('radio',{name:'A person decides'}).check()
    await scriptsOff.getByRole('link',{name:'Compare all four choices'}).click()
    await scriptsOff.locator('#choice-lead:target').getByRole('heading',{name:'A person decides'}).waitFor()
    await scriptsOff.goto(url.href)
    const main = await metadata(scriptsOff)
    assert.equal(main.title,'Driftframe Studios Adjustable 2×2')
    await scriptsOff.getByRole('heading',{level:1,name:main.title,exact:true}).waitFor()
    assert.equal(main.canonical,origin)
    assert.equal(main.url,origin)

    await scriptsOff.goto(new URL('?s=' + privateValue + '#scenario=' + privateValue,url).href)
    const shared = await metadata(scriptsOff)
    assert.equal(shared.canonical,main.canonical)
    assert.equal(shared.url,main.url)
    assert.equal(shared.image,main.image)
    assert.ok(!(await scriptsOff.locator('head').innerHTML()).includes(privateValue))

    const image = new URL(main.image)
    assert.equal(image.origin,new URL(origin).origin)
    assert.equal(main.imageType,'image/png')
    assert.match(main.imageAlt,/verification effort/)
    assert.equal(main.card,'summary_large_image')
    assert.equal(main.cardImage,main.image)
    const picture = await requestAsset(scriptsOff,new URL(image.pathname + image.search,url),main.imageType)
    assert.deepEqual(pngSize(picture),[1200,630])
    assert.deepEqual([main.width,main.height],pngSize(picture))
    assert.equal(image.searchParams.get('v'),createHash('sha256').update(picture).digest('hex').slice(0,12))

    const svg = main.icons.find(icon => icon.type === 'image/svg+xml')
    assert.match((await requestAsset(scriptsOff,svg.href,svg.type)).toString(),/<svg\b/)
    for (const size of [48,180]) {
      const icon = main.icons.find(icon => icon.size === size)
      assert.deepEqual(pngSize(await requestAsset(scriptsOff,icon.href,icon.type)),[size,size])
    }
    for (const file of ['robots.txt','llms.txt']) {
      const discovery = await requestAsset(scriptsOff,new URL(file,url),'text/plain')
      assert.ok(!discovery.includes(privateValue))
    }

    const footer = scriptsOff.getByRole('contentinfo')
    const docs = footer.getByRole('link',{name:'Developer docs & glossary',exact:true})
    const checkDocs = async () => {
      assert.equal(await docs.getAttribute('href'),'https://driftframestudios.org/')
      assert.ok(await docs.evaluate(link=>link.hasAttribute('data-offsite')))
    }
    const relatedSites = () => footer.getByRole('navigation',{name:'Related sites'})
      .locator('a[data-offsite]').evaluateAll(links => links.map(link => link.href))
    const destinations = ['https://vik.guru/','https://kindlight.systems/','https://schemas.radiantnull.com/','https://github.com/driftframestudios']
    await checkDocs()
    assert.deepEqual(await relatedSites(),destinations)
    const credit = await footer.locator('span').allTextContents()
    await footer.getByRole('link',{name:'How to read the cube'}).click()
    await scriptsOff.getByRole('heading',{name:'Terms and implementation'}).waitFor()
    assert.match(await footer.innerText(),/Created by Vikrant Varun Kudesia/)
    assert.deepEqual(await footer.locator('span').allTextContents(),credit)
    await checkDocs()
    assert.deepEqual(await relatedSites(),destinations)
    await scriptsOff.getByRole('link',{name:main.title,exact:true}).waitFor()
    const learning = await metadata(scriptsOff)
    assert.equal(learning.canonical,new URL('learn.html',origin).href)
    assert.equal(learning.url,learning.canonical)
    assert.notEqual(learning.description,main.description)
    await scriptsOff.goto(new URL('learn.html#method-memory',url).href)
    await scriptsOff.locator('#method-memory summary').click()
    await scriptsOff.getByRole('heading',{name:'LangGraph Store'}).waitFor()
    await scriptsOff.goto(new URL('learn.html#field-receipts-recall',url).href)
    await scriptsOff.locator('#field-receipts-recall').getByText(/Hit@N.*exact match/).waitFor()
  } finally {
    await scriptsOff.close()
  }

  const recovery = await browser.newPage({viewport:{width:390,height:844}})
  const position = locator => locator.evaluate(element => {
    const {left,top,width,height} = element.getBoundingClientRect()
    return [left+scrollX,top+scrollY,width,height]
  })
  try {
    await recovery.route('**/assets/index-*.js',route => route.abort(),{times:1})
    await recovery.goto(new URL('?view=workspace&utm_source=signature',url).href)
    const choice = recovery.getByRole('radio',{name:'Audit the rule'})
    await choice.check()
    await recovery.evaluate(() => document.fonts.ready)
    const opening = await position(choice)
    await recovery.getByText(/Keep evidence of each step/).waitFor()
    await recovery.getByRole('button',{name:'Try the 3D view again'}).click()
    const square = recovery.locator('[data-square=audit][aria-pressed=true]')
    await square.waitFor()
    await recovery.waitForURL(address => address.hash.startsWith('#scenario='))
    await recovery.evaluate(() => document.fonts.ready)
    const settled = await position(square)
    assert.ok(settled.every((value,i)=>Math.abs(value-opening[i])<1),
      `Keep the chosen square in place when 3D controls arrive. Opening [${opening}], ready [${settled}]`)
  } finally {
    await recovery.close()
  }
}
