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

  // Start a second turn before the first caption and picture can be captured together.
  await page.emulateMedia({reducedMotion:'no-preference'})
  await command('present')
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
