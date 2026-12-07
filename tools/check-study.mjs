// Exercise the two handoffs that need a real layout and the browser's motion clock.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const url = new URL(process.argv[2] || 'http://127.0.0.1:8000/study/')
if (!['127.0.0.1','localhost'].includes(url.hostname)) throw new Error('Serve the study on loopback first.')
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

  // Start a second turn before the first caption and picture can be captured together.
  await page.emulateMedia({reducedMotion:'no-preference'})
  await command('present')
  await command('drawer')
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
} finally {
  await browser.close()
}
