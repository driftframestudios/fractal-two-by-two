import {mountFocus} from './focus.mjs'
import {methodText, shelfWords} from './methods.mjs'
import {mountRack} from './rack.mjs'
import {project, rearrange} from './matrix.mjs'
import {areas, comparisons, credit, estimate, timeChange, words as w} from './copy.mjs'
import {applyDesign} from './design.mjs'

const root = document.getElementById('decision-stage')
const get = selector => root.querySelector(selector)
const all = selector => [...root.querySelectorAll(selector)]
const homes = ['use', 'model', 'scale', 'data', 'eval', 'access']
const poses = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)']
const swatches = ['tiffany', 'cobalt', 'gold', 'coral']
const fieldKeys = ['rate', 'pace', 'monthly']
const initial = {
  area:'use', comparison:'task', selections:{task:'review'}, layouts:{}, mode:'dark', flat:false,
  work:{rate:100, pace:20, monthly:10000}
}
const state = structuredClone(initial)
let draft = {...state.work}
let prior, inspecting, drag, returnView
let panel = '', presenting = false, yaw = 0
const areaIds = Object.keys(areas)
const keyOf = () => state.area === 'use' ? state.comparison : state.area
const current = () => state.area === 'use' ? comparisons[state.comparison] : areas[state.area]
const position = () => homes.indexOf(current().parent || state.area)
const selection = () => state.selections[keyOf()]
const choice = () => current().choices[inspecting ?? selection()]
const matrix = () => project(current(), state.layouts[keyOf()])
const activeTile = () => get('.active [aria-pressed=true]') || get('.active .tile')
const focusChoice = () => activeTile().focus({preventScroll:true})
const selectedInfo = () => matrix().cells.find(c => c.id === (inspecting ?? selection()))
const action = (id, text, cls = '') => '<button type="button" data-do="' + id + '" class="' + cls + '">' + text + '</button>'
const pick = (id, name, options) =>
  '<label class="picker"><span class="field-label">' + name + '</span><select data-pick="' + id + '">' +
  Object.entries(options).map(([key, value]) => '<option value="' + key + '">' + value + '</option>').join('') + '</select></label>'

root.innerHTML = `
  <header>
    <h1 class="brand"><b aria-hidden="true"></b>${w.product}</h1>
    <div class="tools">${action('guide', w.guide)}${action('present', w.present, 'primary')}</div>
  </header>
  <div class="field">
    <div class="mast">
      <div class="topic"></div><h2 id="decision-question"></h2>
    </div>
    <div class="world">
      <div class="grips">${['left','right','up','down'].map((key,i) =>
        '<button type="button" class="grip ' + key + '" data-do="' + key + '" aria-label="' + w.turn[i] + '">' + ['←','→','↑','↓'][i] + '</button>').join('')}</div>
      <div class="map">
        <div class="orbit" aria-hidden="true"></div>
        <div class="rig" role="group" aria-label="${w.matrix}"></div>
        <div class="rails">${action('rows', w.rows)}${action('cols', w.cols)}</div>
      </div>
    </div>
    <svg class="thread" aria-hidden="true"><path/><circle r="3"/></svg>
    <aside><small></small><h3></h3><div class="conditions"></div><p></p><div class="next"></div></aside>
  </div>
  <section class="closeup" hidden></section>
  <div class="bar">
    <div class="area-slot"></div>
    <nav class="navigator" aria-label="${w.area}">
      <span class="field-label">${w.area}</span>
      <button type="button" data-do="prev" aria-label="${w.previous}">←</button>
      <button type="button" class="read-card" data-do="areas" aria-expanded="false"><strong></strong><span>${w.all} ↗</span></button>
      <button type="button" data-do="next" aria-label="${w.next}">→</button>
    </nav>
    <div class="tools">${action('work', w.work)}${action('flat', w.square)}<div class="mode-slot"></div></div>
  </div>
  <div class="arrange">
    ${action('transpose', w.transpose)}
    <details class="pair-choices"><summary>${w.compareBy}</summary><div></div></details>
    <details class="method-shelf"><summary>${shelfWords.heading}<span class="method-current"></span></summary>
      <div class="method-layout">
        <div class="method-index"><label>${shelfWords.search}<input type="search" class="method-filter"></label>
          <div class="method-bank"></div><p class="empty-methods" hidden>${shelfWords.empty}</p></div>
        <section class="method-reading"></section>
      </div>
    </details>
    <details class="comparison"><summary>${w.breakdown}</summary><div></div></details>
  </div>
  <nav class="directory" aria-label="${w.all}" hidden></nav>
  <button type="button" data-do="drawer" class="handle" aria-label="${w.controls}"><span></span></button>
  <section class="drawer" hidden>
    <div class="drawer-head"><h3></h3>${action('close', w.close)}</div>
    <div class="presentation-tools"></div><div class="presentation-route"></div>
    <form>
      <div class="inputs">${fieldKeys.map(key => `<div><label for="review-${key}">${w[key]}</label>
        <input id="review-${key}" type="number" min="${key === 'pace' ? 1 : 0}" step="1"
          inputmode="numeric" required name="${key}" aria-describedby="error-${key}">
        <span class="error" id="error-${key}"></span></div>`).join('')}</div>
      <div class="result" aria-live="polite"></div>
      <div class="tools">${action('preset', w.trySlower)}${action('undo', w.undo)}${action('cancel', w.cancel)}
        <button type="submit" class="primary">${w.apply}</button></div>
      <details class="rack-notes"><summary>${shelfWords.costBasis}</summary>${methodText('labor')}</details>
    </form>
    <article></article>
  </section>
  <div class="visually" role="status"></div>`

const rack = mountRack(get('form'), w)
const route = []
const previousArea = () => route.at(-1)?.area || current().parent
const detailView = mountFocus(root, w, choose, {
  enter:() => perform('child'),
  label:key => areas[key].label
}, () => {
  detailView.close()
  draw()
  activeTile().focus()
})
const pairs = get('.pair-choices')
pairs.querySelector('div').innerHTML = Object.entries(w.compareLabels).map(([id, label]) =>
  '<button type="button" data-pair="' + id + '">' + label + '</button>').join('')
const areaSelect = pick('area', w.area, Object.fromEntries(Object.entries(areas).map(([id, a]) => [id, a.label])))
const directory = get('.directory')
directory.innerHTML = areaIds.map(id => {
  const a = areas[id]
  return '<button type="button" data-destination="' + id + '"><strong>' + a.label +
    '</strong><span>' + a.prompt + '</span></button>'
}).join('')

function showAreas(open) {
  directory.hidden = !open
  for (const control of all('[data-do=areas]')) control.setAttribute('aria-expanded', String(open))
  if (open) directory.querySelector('[aria-current=true]').focus()
  else if (get('.read-card').offsetWidth) get('.read-card').focus({preventScroll:true})
}

const modeSelect = pick('mode', w.view, w.modes)
get('.area-slot').innerHTML = areaSelect + action('areas', w.all)
get('.mode-slot').innerHTML = modeSelect
get('.presentation-tools').innerHTML = areaSelect + action('areas', w.all, 'present-areas') + modeSelect + action('work',w.work) + action('guide',w.guide) +
  action('rows',w.rows) + action('cols',w.cols) + action('transpose', w.transpose) + action('exit',w.exit)
for (const [i, pose] of poses.entries()) {
  const face = document.createElement('div')
  face.className = 'face'
  face.style.transform = pose + ' translateZ(calc(var(--size) / 2))'
  face.innerHTML = swatches.map(tone => `<button type="button" class="tile ${tone}">
    <span class="art" aria-hidden="true"></span><strong></strong><span class="amount"></span>
  </button>`).join('') + '<div class="side-title" aria-hidden="true">' + areas[homes[i]].short + '</div>'
  get('.rig').append(face)
}

function turnPose(dx = 0, dy = 0) {
  const index = position()
  const pitch = index === 4 ? -90 : index === 5 ? 90 : 0
  get('.rig').style.transform = state.flat ? 'none' :
    'rotateX(var(--tilt)) rotateY(var(--yaw)) rotateX(' + (pitch + dy) + 'deg) rotateY(' + (yaw + dx) + 'deg)'
}

function paintAxis(id, axis, direction) {
  const [first,last] = axis.endpoints.map(endpoint => endpoint[1])
  const rail = get('.rails [data-do=' + id + ']')
  rail.innerHTML = '<i class="direction">' + w[id] + ' · ' + (id === 'rows' ? '↓' : '→') +
    '</i><strong>' + axis.label + '</strong><span class="first">' + first + '</span><span>' + last + '</span>'
  rail.setAttribute('aria-description', w[id] + '. ' + direction + ' · ' + first + ' → ' + last)
  const tool = get('.presentation-tools [data-do=' + id + ']')
  tool.textContent = w[id] + ' · ' + axis.label + ' (' + first + ' → ' + last + ')'
}

function readMatrix({x,y,cells}) {
  const row = i => '<tr><th scope="row">' + y.endpoints[i][1] + '</th>' +
    cells.filter(c => c.row === i + 1).map(c =>
      '<td>' + (c.id === selection() ? '<strong>' + c.title + ' · ' + w.select + '</strong>' : c.title) + '</td>'
    ).join('') + '</tr>'
  get('.comparison div').innerHTML = '<table><caption>' + current().prompt + '</caption><thead><tr><th scope="col">' +
    y.label + ' ↓</th>' + x.endpoints.map(([,value]) => '<th scope="col">' + x.label + ' · ' + value + '</th>').join('') +
    '</tr></thead><tbody>' + row(0) + row(1) + '</tbody></table>'
}

function draw() {
  for (const animation of animations) animation.cancel()
  const view = matrix()
  applyDesign(root, state.mode)
  root.classList.toggle('flat', state.flat)
  root.classList.toggle('presenting', presenting)
  root.classList.toggle('open', Boolean(panel))
  get('.topic').textContent = current().label
  get('.read-card strong').textContent = current().label
  get('.present-areas').textContent = current().label + ' · ' + w.all
  for (const button of all('[data-destination]')) button.setAttribute('aria-current', String(button.dataset.destination === state.area))
  pairs.hidden = state.area !== 'use'
  for (const btn of all('[data-pair]')) btn.setAttribute('aria-pressed',String(btn.dataset.pair === state.comparison))
  paintAxis('rows',view.y,w.rowOrder)
  paintAxis('cols',view.x,w.colOrder)
  readMatrix(view)
  get('h2').textContent = current().prompt
  for (const grip of all('.grip')) grip.setAttribute('aria-label', w.open(areas[turnTarget(grip.dataset.do)].label))
  get('[data-do=flat]').textContent = state.flat ? w.cube : w.square
  all('select').forEach(el => { el.value = state[el.dataset.pick] })
  all('.face').forEach((face, i) => {
    const active = i === position()
    face.setAttribute('aria-hidden', String(!active))
    if (active) delete face.dataset.side
    else face.dataset.side = homes[i]
    face.classList.toggle('active', active)
    const area = active ? current() : areas[homes[i]]
    const projected = active ? view : project(area)
    const ids = Object.keys(area.choices)
    const buttons = [...face.querySelectorAll('.tile')]
    // Keep the same button for each outcome. DOM reading order follows the settled face.
    for (const cell of projected.cells) {
      const tone = swatches[ids.indexOf(cell.id)]
      const tile = buttons.find(button => button.classList.contains(tone))
      tile.inert = !active
      tile.dataset.square = cell.id
      tile.style.gridArea = cell.row + ' / ' + cell.column
      tile.setAttribute('aria-pressed', String(active && cell.id === selection()))
      tile.querySelector('strong').textContent = cell.title
      tile.querySelector('.amount').textContent = ''
      tile.setAttribute('aria-description', cell.conditions)
      if (face.children[(cell.row - 1) * 2 + cell.column - 1] !== tile) {
        face.insertBefore(tile, face.children[(cell.row - 1) * 2 + cell.column - 1])
      }
    }
  })
  turnPose()
  detailView.update(view)
  updateEstimate()
  inspect()
}

function inspect(id) {
  inspecting = id
  const [title, description, next] = choice() || [current().label, w.previewChoice]
  get('aside .conditions').textContent = selectedInfo()?.conditions || ''
  const parent = previousArea()
  get('aside small').textContent = choice() ? (id === undefined || id === selection() ? w.select : w.look) : w.area
  get('aside h3').textContent = title
  get('aside p').textContent = description
  const actions = (next ? action('child', w.open(areas[next].short)) : '') +
    (parent ? action('parent',w.home(areas[parent].short)) : '') +
    (id !== undefined && id !== selection() ? action('select', w.use) : '')
  if (get('.next').innerHTML !== actions) get('.next').innerHTML = actions
  const routeControls = get('.presentation-route')
  if (routeControls.innerHTML !== actions) routeControls.innerHTML = actions
  requestAnimationFrame(thread)
}

function thread() {
  if (detailView.active() || presenting || get('.field').clientWidth < 760 || root.classList.contains('turning')) return
  const tile = get('.active [data-square="' + (inspecting ?? selection()) + '"]')
  get('.thread').toggleAttribute('hidden', !tile)
  if (!tile) return
  const a = tile.getBoundingClientRect(), b = get('aside').getBoundingClientRect(), box = get('.field').getBoundingClientRect()
  const x = a.right - box.left - 12, y = a.top + a.height * 0.45 - box.top
  const end = b.left - box.left, bottom = b.top + 12 - box.top
  get('path').setAttribute('d', `M${x} ${y} C${x + 48} ${y},${end - 52} ${bottom},${end} ${bottom}`)
  get('circle').setAttribute('cx', x)
  get('circle').setAttribute('cy', y)
}

let entrySide = 0
function browse(key, side = 0, followingEdge = false) {
  if (!followingEdge) route.length = 0
  detailView.close()
  entrySide = side
  const home = areas[key].parent || key
  const target = homes.indexOf(home)
  const angle = target < 4 ? -90 * target : 0
  yaw = angle + 360 * Math.round((yaw - angle) / 360)
  state.area = key
  draw()
  get('[role=status]').textContent = w.areaChanged(current().label)
}

function turnTarget(key) {
  const at = position()
  const ring = at < 4 ? at : entrySide
  const horizontal = key === 'right' || key === 'left'
  const returns = at === 4 ? key === 'down' : key === 'up'
  const target = horizontal ? (ring + (key === 'right' ? 1 : 3)) % 4
    : at < 4 ? (key === 'up' ? 4 : 5) : (ring + (returns ? 0 : 2)) % 4
  return homes[target]
}

function turn(key) {
  const side = position() < 4 ? position() : entrySide
  browse(turnTarget(key), side)
}

function updateEstimate() {
  rack.refresh()
  const result = estimate(draft)
  for (const name of fieldKeys) {
    const input = get('[name=' + name + ']')
    const invalid = !Number.isSafeInteger(draft[name]) || draft[name] < (name === 'pace' ? 1 : 0)
    input.setAttribute('aria-invalid',String(invalid))
    get('#error-' + name).textContent = invalid ? (name === 'pace' ? w.needPace : w.needAmount) : ''
  }
  const preview = !result.invalid && panel === 'work' && fieldKeys.some(k => draft[k] !== state.work[k])
  const {unit, total, reading} = preview ? result : estimate(state.work)
  const leading = preview ? w.preview + ' · ' : ''
  const line = get('.result')
  line.textContent = result.invalid ? fieldKeys.filter(k => get('[name=' + k + ']').getAttribute('aria-invalid') === 'true')
    .map(k => w[k] + ' · ' + get('#error-' + k).textContent).join(' ') : leading + unit + ' · ' + reading
  if (preview) {
    const change = document.createElement('strong')
    change.textContent = timeChange(state.work, draft)
    line.prepend(change)
  }
  get('button[type=submit]').disabled = Boolean(result.invalid)
  get('[data-do=undo]').hidden = !prior
  const review = get('.active [data-square=review] .amount')
  if (review) {
    review.textContent = leading + w.perMonth(total)
    detailView.setCost(review.textContent)
  }
}

function show(key) {
  rack.endGesture()
  panel = key
  const guide = key === 'guide'
  get('.drawer').hidden = !key
  if (!key && !directory.hidden) showAreas(false)
  root.classList.toggle('open', Boolean(key))
  get('.drawer-head h3').textContent = key === 'work' ? w.sample : guide ? w.guideTitle : w.about
  get('form').hidden = key !== 'work'
  get('article').hidden = key === 'work'
  get('article').innerHTML = !key || key === 'work' ? '' : (guide ?
    '<p>' + w.guideBody + '</p><p>' + w.axisHelp + '</p><p>' + w.guideTask + '</p>' + action('docs',w.learn) :
    '<p>' + w.glossary + '</p><p>' + w.method + '</p>' + '<a href="learn.html" target="_blank" rel="noopener">' + w.learn + '</a><a href="https://kindlight.systems/practitioner-probes" target="_blank" rel="noopener noreferrer">' + w.source + '</a>' + action('guide',w.backGuide)) +
    (guide ? '<p class="credit">' + credit + '</p>' : '')
  if (key === 'work') fieldKeys.forEach(k => {get('[name=' + k + ']').value = Number.isFinite(draft[k]) ? draft[k] : ''})
  updateEstimate()
  if (key) {
    get('[data-do=close]').focus({preventScroll:true})
    if (get('.drawer').getBoundingClientRect().bottom > window.innerHeight)
      get('.drawer').scrollIntoView({block:'nearest'})
  }
  else get(presenting ? '.handle' : '[data-do=' + (lastTool === 'work' ? 'work' : 'guide') + ']').focus({preventScroll:true})
  requestAnimationFrame(thread)
}

let animations = []
function animateTiles(motions, duration) {
  for (const running of animations) running.cancel()
  const batch = motions.map(([tile,frames]) => tile.animate(frames, {duration,easing:'cubic-bezier(.2,.85,.35,1.12)'}))
  animations = batch
  root.classList.add('moving-tiles')
  Promise.allSettled(batch.map(a => a.finished)).then(() => {
    if (batch !== animations) return
    root.classList.remove('moving-tiles')
    animations = []
    thread()
  })
}

let lastTool = 'work'
function perform(key) {
  if (key === 'next' || key === 'prev') {
    const offset = key === 'next' ? 1 : -1
    browse(areaIds[(areaIds.indexOf(state.area) + offset + areaIds.length) % areaIds.length])
  }
  if (key === 'areas') showAreas(directory.hidden)
  if (['left','right','up','down'].includes(key)) turn(key)
  if (key === 'flat') { detailView.close(); state.flat = !state.flat; draw() }
  if (['rows','cols','transpose'].includes(key)) {
    const from = matrix()
    state.layouts[keyOf()] = rearrange(state.layouts[keyOf()], key)
    draw()
    const {x, y, cells} = matrix()
    const say = axis => w.announceAxis(axis.label, ...axis.endpoints.map(([,v]) => v))
    get('[role=status]').textContent = [say(x), say(y), choice()?.[0]].filter(Boolean).join('. ')
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const motions = []
      for (const cell of cells) {
        const tile = get('.active [data-square="' + cell.id + '"]')
        const start = from.cells.find(c => c.id === cell.id)
        const dx = (start.column - cell.column) * 100, dy = (start.row - cell.row) * 100
        if (dx || dy) motions.push([tile, [
          {transform:'translate(' + dx + '%, ' + dy + '%) scale(.95)'}, {transform:'none'}
        ]])
      }
      animateTiles(motions,300)
    }
  }
  if (key === 'select' && inspecting !== undefined) {
    choose(inspecting)
  }
  if (key === 'child' || key === 'parent') {
    const destination = key === 'parent' ? previousArea() : choice()?.[2]
    if (destination) {
      let side = 0
      if (key === 'child') {
        state.selections[keyOf()] = inspecting ?? selection()
        route.push({area:state.area, side:entrySide})
      } else {
        side = route.pop()?.side ?? 0
      }
      const nested = current().parent || areas[destination].parent
      browse(destination,side,true)
      if (nested && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const motions = matrix().cells.map(c => {
          const tile = get('.active [data-square="' + c.id + '"]')
          const x = c.column === 2 ? 1 : -1, y = c.row === 2 ? 1 : -1
          return [tile,[{transform:'translate(' + x * 14 + '%, ' + y * 14 + '%) scale(.76)',opacity:.3}, {transform:'none',opacity:1}]]
        })
        animateTiles(motions,380)
      }
      focusChoice()
    }
  }
  if (key === 'present' || key === 'exit') {
    if (!directory.hidden) showAreas(false)
    detailView.close()
    presenting = key === 'present'
    if (presenting) { returnView = state.flat; state.flat = false }
    else state.flat = returnView
    show('')
    draw()
    if (presenting) focusChoice()
    else get('[data-do=present]').focus({preventScroll:true})
  }
  if (key === 'work' || key === 'guide' || key === 'docs') { lastTool = key; show(key) }
  if (key === 'drawer') show(panel ? '' : lastTool)
  if (key === 'close') show('')
  if (key === 'preset') { draft.pace = 16; get('[name=pace]').value = 16; updateEstimate() }
  if (key === 'cancel') { draft = {...state.work}; show('') }
  if (key === 'undo' && prior) { state.work = prior; prior = undefined; draft = {...state.work}; show('work') }
}

function choose(id, source) {
  // Read the old geometry before hiding it. The new face and its parked peers own all interaction.
  const pieces = Object.fromEntries(all('.active .tile').map(t => [t.dataset.square,t.getBoundingClientRect()]))
  const start = source?.getBoundingClientRect() ?? pieces[id]
  const colors = Object.fromEntries(Object.keys(current().choices).map((key,i) => [key,swatches[i]]))
  const parked = detailView.active() ? null : pieces
  detailView.close()
  state.selections[keyOf()] = id
  draw()
  detailView.open(current(),matrix(),id,colors,start,parked)
}

root.addEventListener('click', e => {
  const button = e.target.closest('button')
  const side = e.target.closest('[data-side]')
  if (side) {
    if (!root.classList.contains('turning') && !drag) browse(side.dataset.side)
  }
  else if (button?.dataset.pair) {
    detailView.close()
    state.comparison = button.dataset.pair
    pairs.open = false
    draw()
    get('[role=status]').textContent = current().prompt + ' ' + (choice()?.[0] || w.previewChoice)
    get('.rails [data-do=cols]').focus()
  }
  else if (button?.dataset.destination) {
    browse(button.dataset.destination)
    showAreas(false)
    if (presenting) get('.present-areas').focus()
    else activeTile().focus()
  }
  else if (button?.matches('[data-square]')) choose(button.dataset.square)
  else if (button?.dataset.do) perform(button.dataset.do)
  else if (presenting && e.target.closest('.world')) show(panel ? '' : lastTool)
})
root.addEventListener('change', e => {
  if (e.target.dataset.pick === 'area') browse(e.target.value)
  if (e.target.dataset.pick === 'mode') { state.mode = e.target.value; draw() }
})
root.addEventListener('focusin', e => {
  if (e.target.matches('.active .tile')) inspect(e.target.dataset.square)
})
root.addEventListener('pointerover', e => {
  if (!drag && e.pointerType === 'mouse' && e.target.matches('.active .tile')) inspect(e.target.dataset.square)
})
get('.field').addEventListener('pointerleave', e => {
  // A touch release can leave the field before the browser dispatches its click.
  if (e.pointerType === 'mouse' && !get('aside').contains(document.activeElement)) inspect()
})
root.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if (!directory.hidden) {
    showAreas(false)
    all('[data-do=areas]').find(el => el.offsetWidth)?.focus()
  }
  else if (e.target.closest('details[open]')) {
    const details = e.target.closest('details')
    details.open = false
    details.querySelector('summary').focus()
  }
  else if (drag) stopDrag()
  else if (panel) show('')
  else if (detailView.active()) detailView.escape()
  else if (presenting) perform('exit')
  else inspect()
})
get('form').addEventListener('input', e => {
  if (!fieldKeys.includes(e.target.name)) return
  draft[e.target.name] = e.target.valueAsNumber
  updateEstimate()
})
get('form').addEventListener('submit', e => {
  e.preventDefault()
  prior = state.work
  state.work = {...draft}
  show('')
  get('[role=status]').textContent = estimate(state.work).reading
})

const grips = get('.grips')
function stopDrag() {
  const last = drag
  drag = undefined
  root.classList.remove('dragging')
  if (last?.el.hasPointerCapture(last.id)) last.el.releasePointerCapture(last.id)
  turnPose()
}
grips.addEventListener('pointerdown', e => {
  if (drag || !e.isPrimary || e.button !== 0) return stopDrag()
  drag = {el:e.target, id:e.pointerId, x:e.clientX, y:e.clientY, delta:0}
  e.target.setPointerCapture(e.pointerId)
})
grips.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return
  const horizontal = ['left','right'].includes(drag.el.dataset.do)
  const delta = horizontal ? e.clientX - drag.x : e.clientY - drag.y
  if (Math.abs(delta) < 5 && !drag.moved) return
  drag.moved = true
  drag.delta = delta
  root.classList.add('dragging')
  const angle = 68 * Math.tanh(delta / 115)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) turnPose(horizontal ? angle : 0, horizontal ? 0 : -angle)
})
grips.addEventListener('pointerup', e => {
  if (e.pointerId !== drag?.id) return
  const {moved,delta,el} = drag
  stopDrag()
  if (!moved) return
  const suppress = ev => ev.stopPropagation()
  el.addEventListener('click', suppress, {once:true})
  setTimeout(() => el.removeEventListener('click', suppress), 0)
  if (Math.abs(delta) > 32) turn(['left','right'].includes(el.dataset.do) ? (delta < 0 ? 'right' : 'left') : (delta < 0 ? 'down' : 'up'))
})
for (const event of ['lostpointercapture','pointercancel']) grips.addEventListener(event, () => { if (drag) stopDrag() })
get('.rig').addEventListener('transitionrun', () => root.classList.add('turning'))
get('.rig').addEventListener('transitionend', () => {root.classList.remove('turning'); thread()})
get('.rig').addEventListener('transitioncancel', () => {root.classList.remove('turning'); thread()})
new ResizeObserver(() => { if (drag) stopDrag(); thread() }).observe(get('.field'))
draw()
