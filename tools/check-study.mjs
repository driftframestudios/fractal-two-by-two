// Exercise the two handoffs that need a real layout and the browser's motion clock.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {checkStaticEntry} from './check-entry.mjs'

const url = new URL(process.argv[2] || 'http://127.0.0.1:4173/')
if (!['127.0.0.1','localhost'].includes(url.hostname)) throw new Error('Serve the preview on loopback first.')
const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
try {
  const page = await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(url.href)
  const click = selector => page.locator(selector + ':visible').click()
  const command = name => click('[data-do=' + name + ']')

  // Delivery also belongs to Evaluation. The route through Models must win on return.
  await command('child')
  await command('right')
  await command('left')
  assert.equal(await page.locator('aside [data-do=parent]').innerText(),'Back to Use cases')
  await click('[data-square=group]')
  await click('[data-inside]')
  await command('areas')
  await click('[data-destination=delivery]')
  await command('close-areas')
  await command('parent')
  const group = page.locator('[data-square=group]')
  assert.equal(await group.getAttribute('aria-pressed'),'true')
  assert.ok(await group.evaluate(button => button === document.activeElement),'Return focus to Group batches')

  const work = page.locator('.bar [data-do=work]')
  await work.click()
  const pace = page.getByLabel('Reviews per paid hour',{exact:true})
  await pace.fill('16')
  assert.equal(await work.getAttribute('aria-expanded'),'true')
  assert.match(await page.locator('.result').innerText(),/125/)
  await work.click()
  assert.equal(await work.getAttribute('aria-expanded'),'false')
  await work.press('Space')
  assert.equal(await pace.inputValue(),'16','Closing the disclosure keeps the unfinished review pace')
  await command('cancel')
  await command('guide')
  const learning = page.locator('.guide-links a').first(), probes = page.locator('.guide-links a').last()
  assert.equal(await learning.getAttribute('data-offsite'),null,'Learning notes share the origin even when opened in another tab')
  assert.ok(await probes.evaluate(a=>a.hasAttribute('data-offsite') && getComputedStyle(a,'::after').maskImage !== 'none'))
  await click('[data-guide=close]')

  // Drag an exposed side, then pull back from the empty stage before the first turn settles.
  await page.emulateMedia({reducedMotion:'no-preference'})
  await command('present')
  const drag=async(x,y,dx)=>{
    await page.mouse.move(x,y);await page.mouse.down()
    await page.mouse.move(x+dx,y,{steps:5});await page.mouse.up()
  }
  const face=page.locator('h2.showcase-title'),startOfTurn=page.url()
  const edge=await page.locator('.rig [data-edge=right]').first().boundingBox()
  await drag(edge.x+edge.width/2,edge.y+edge.height/2,-85)
  assert.equal(await face.textContent(),'What happens when demand spikes?')
  const spikeView=page.url()
  const picture=await page.locator('.map').boundingBox()
  await drag(picture.x+9,picture.y+11,85)
  assert.equal(await face.textContent(),'How quickly does an answer need to arrive?')
  await page.locator('.rig:not(.rolling)').waitFor()
  await drag(picture.x+9,picture.y+11,15)
  await page.goBack()
  assert.equal(page.url(),spikeView,'A small canceled drag leaves the prior face one Back away')
  assert.equal(await face.textContent(),'What happens when demand spikes?')
  await page.goBack();assert.equal(page.url(),startOfTurn)
  assert.equal(await face.textContent(),'How quickly does an answer need to arrive?')
  assert.equal(await group.getAttribute('aria-pressed'),'true')
  assert.equal(await page.locator('.field > aside').isVisible(),false,'A drag must not select a new block or open a reading')
  await group.press('Enter');await page.locator('aside h3').filter({hasText:'Group batches'}).waitFor()
  await page.keyboard.press('Escape')

  // Start a second turn before the first caption and picture can be captured together.
  await command('drawer')
  const showWork = page.locator('.presentation-tools [data-do=work]')
  await showWork.press('Space')
  await pace.fill('18')
  await showWork.press('Space')
  assert.ok(await showWork.evaluate(b=>b===document.activeElement))
  await page.keyboard.press('Space')
  assert.equal(await pace.inputValue(),'18','The speaker can reopen Human work without closing Showcase controls')
  await showWork.press('Space')
  await page.getByLabel('Include question and axes').check()
  await page.evaluate(() => {
    const turn = document.querySelector('.showcase-rotation [data-do=right]')
    turn.click()
    document.querySelector('[data-do=snapshot]').click()
    turn.click()
  })
  await page.getByRole('alert').filter({hasText:'save again'}).waitFor()
  await page.locator('.rig:not(.rolling)').waitFor()
  const download = page.waitForEvent('download')
  await command('snapshot')
  const image = await download
  assert.equal(await image.failure(),null,'A settled decision can be saved after an interrupted capture')
  const png = await readFile(await image.path())
  assert.equal(png.toString('ascii',1,4),'PNG')
  assert.ok(png.readUInt32BE(20) > png.readUInt32BE(16),'The labeled picture needs room above the square for the question and axes')
  assert.deepEqual(errors,[])

  const phone = await browser.newPage({
    viewport:{width:390,height:844}, isMobile:true, hasTouch:true, reducedMotion:'reduce'
  })
  let releaseGuide
  const heldGuide = new Promise(resolve => { releaseGuide = resolve })
  let guideRequested = false
  await phone.route('**/assets/guide.js', async route => {
    guideRequested = true
    await heldGuide
    await route.abort()
  }, {times:1})
  await phone.goto(url.href)
  const guide = phone.getByRole('button',{name:'Guide',exact:true}).first()
  const question = phone.locator('#decision-question')
  await phone.locator('[data-do=present]').tap()
  // Browser touch input exercises pointer capture and whether page panning cancels a swipe.
  const touch=await phone.context().newCDPSession(phone)
  const swipe=async(x,y,dy)=>{
    const point=y=>[{x,y,id:1}]
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:point(y)})
    for(const part of [.25,.6,1])await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:point(y+dy*part)})
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  const mat=await phone.locator('.map').boundingBox()
  await swipe(mat.x+9,mat.y+11,76)
  assert.equal(await question.textContent(),'How will the team catch a problem?')
  const block=await phone.locator('.rig [data-slot="3"]').boundingBox()
  await swipe(block.x+block.width/2,block.y+block.height/2,-76)
  assert.equal(await question.textContent(),'Who checks the work?')
  await phone.locator('.rig [data-square=review]').tap()
  await phone.locator('aside h3').filter({hasText:'Review together'}).waitFor()
  await phone.locator('.showcase-strip [data-do=exit]').tap()
  await touch.detach()
  assert.equal(await guide.getAttribute('aria-expanded'),'false')
  assert.equal(guideRequested,false,'The opening face can appear before the Guide is requested')
  await guide.tap()
  await phone.getByRole('status').filter({hasText:'Opening the Guide'}).waitFor()
  await phone.locator('aside [data-do=child]').tap()
  assert.equal(await question.innerText(),'How quickly does an answer need to arrive?')
  releaseGuide()
  await phone.getByRole('alert').filter({hasText:'The Guide couldn’t open'}).waitFor()
  await phone.getByRole('button',{name:'Try again'}).tap()
  await phone.getByRole('heading',{name:'Explore with the Guide'}).waitFor()
  assert.equal(await guide.getAttribute('aria-expanded'),'true')
  await guide.tap()
  assert.equal(await guide.getAttribute('aria-expanded'),'false')
  assert.equal(await question.innerText(),'How quickly does an answer need to arrive?')
  await guide.tap()
  await phone.locator('[data-guide=work]').tap()
  await phone.locator('.guide-seek input').press('End')
  await phone.getByRole('heading',{name:'Read the change'}).waitFor()
  assert.match(await phone.locator('aside .audience-reading p').first().innerText(),/625 hours.*62,500/)
  await phone.locator('[data-guide=adopt]').tap()
  assert.equal(await question.innerText(),'How quickly does an answer need to arrive?','The original choice remains active during the proposal')
  await phone.locator('[data-do=apply-example]').tap()
  assert.match(await phone.locator('.rig [data-square=review] .amount').innerText(),/62,500/)
  await phone.locator('[data-do=undo-example]').tap()
  assert.equal(await question.innerText(),'How quickly does an answer need to arrive?')
  await checkStaticEntry(browser,url)
} finally {
  await browser.close()
}
