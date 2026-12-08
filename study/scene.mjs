import {readingLine} from './reading-line.mjs'
import {saveSnapshot} from './snapshot.mjs'
import {mountSolid, sliceControls, sliceTurn, turnReadings} from './solid.mjs'
import {mountFocus} from './focus.mjs'
import {examplesFor,methodText, shelfWords, outcomeReading, activityKey} from './methods.mjs'
import {guideTopic} from './field-location.mjs'
import {mountRack} from './rack.mjs'
import {project, rearrange} from './matrix.mjs'
import {areas, comparisons, swatches, estimate, reviewChange, words as w} from './copy.mjs'
import {applyDesign} from './design.mjs'
import {markOffsiteLinks} from './offsite.mjs'
import {mountEdges} from './edges.mjs'
import {audiences,mountAudience} from './audiences.mjs'

const root = document.getElementById('decision-stage')
const footer = document.getElementById('credit')
const get = selector => root.querySelector(selector)
const all = selector => [...root.querySelectorAll(selector)]
const homes = ['use', 'model', 'scale', 'data', 'eval', 'access']
const fieldKeys = ['rate', 'pace', 'monthly']
const initial = {
  area:'use', comparison:'task', selections:{task:'review'}, layouts:{}, mode:'dark', projection:'cube',flat:false, role:'business',
  work:{rate:100, pace:20, monthly:10000}
}
const state = structuredClone(initial)
const subscribers = new Set()
const pendingCommands = []
let restoring = false
function accept(command) {
  if (restoring || walkthrough?.sample()) return
  if (!subscribers.size && root.hasAttribute('data-tool-module')) pendingCommands.push(command)
  for (const subscriber of subscribers) subscriber(command)
}
let draft = {...state.work}
let allReviews
let walkthrough, guideLoading, guideOpener, guideAttempt = 0, requestedQuestion = '', requestedDemo, sampleUnit
let workUnit, setupIdentity
const localEdits = new Map()
const unitKey = snapshot => snapshot.setup ? snapshot.setup.example+'/'+snapshot.setup.variant : 'workspace'
const activeUnit = () => walkthrough?.sample() ? sampleUnit : workUnit
const workLabels = new Proxy(w,{get(target,key) {
  const unit=activeUnit()
  if (!unit) return target[key]
  const labels={pace:unit.work+' per paid hour',monthly:unit.work+' per month',rack:'Time and cost to check '+unit.unit,
    fader:'Adjust monthly checks', needPace:'Enter how many '+unit.unit+' a person can check in a paid hour. Use a number above zero.',
    hourlyPace:n => n.toLocaleString('en-US')+' '+(n===1?unit.singular:unit.unit)+' checked per paid hour',
    monthlyReviews:n => n.toLocaleString('en-US')+' '+(n===1?unit.singular:unit.unit)+' checked per month'}
  return labels[key] ?? target[key]
}})
let prior, inspecting, drag
let panel = '', presenting = false
const areaIds = Object.keys(areas)
const toolLabels={decision:'Rules and sharing',investment:'Cost and funding',field:'Engineering guide'}
const toolButton=(id)=>'<button type="button" data-tool="'+id+'">'+toolLabels[id]+'</button>'
const keyOf = () => state.area === 'use' ? state.comparison : state.area
const current = () => state.area === 'use' ? comparisons[state.comparison] : areas[state.area]
const position = () => homes.indexOf(current().parent || state.area)
const selection = () => state.selections[keyOf()]
const setupTurn = id => activeUnit()?.turns.find(t=>t.pair===keyOf() && t.outcome===id)
const choice = () => current().choices[inspecting ?? selection()]
const matrix = () => project(current(), state.layouts[keyOf()])
const activeTile = () => get('.rig .tile[aria-pressed=true]') || get('.rig .tile')
function focusChoice() {
  const target = activeTile()
  target.focus({preventScroll:true})
  // Frame the resting face before its pieces animate out from the previous choice.
  const nav = get('.navigator')
  if (nav.offsetWidth) {
    const height = window.visualViewport?.height ?? innerHeight
    const bottom = Math.max(...all('.rig [data-square]').map(tile=>tile.getBoundingClientRect().bottom))
    for (const anchor of [nav,get('#decision-question'),get('.map')]) {
      const top = anchor.getBoundingClientRect().top
      if (bottom - top > height) continue
      if (top < 0 || bottom > height) anchor.scrollIntoView({block:'start'})
      return
    }
  }
  target.scrollIntoView({block:'nearest',inline:'nearest'})
}
const selectedInfo = () => matrix().cells.find(c => c.id === (inspecting ?? selection()))
const action = (id, text, cls = '') => '<button type="button" data-do="' + id + '" class="' + cls + '">' + text + '</button>'
const pick = (id, name, options) =>
  '<label class="picker"><span class="field-label">' + name + '</span><select data-pick="' + id + '">' +
  Object.entries(options).map(([key, value]) => '<option value="' + key + '">' + value + '</option>').join('') + '</select></label>'

const firstMatrix = get('#first-matrix')
const firstChoice = firstMatrix.querySelector('input:checked')
const resumeChoice = firstMatrix.contains(document.activeElement)
const entryView = new URLSearchParams(location.search).get('view') ?? 'workspace'
if (entryView==='workspace' && !location.hash.startsWith('#scenario=') && firstChoice && !firstChoice.defaultChecked) {
  state.selections.task = firstChoice.value
  accept({type:'select',outcome:firstChoice.value})
}
// Keep the native choices available for recovery without matching live scene selectors.
const entryBackup = document.createElement('template')
entryBackup.id = 'entry-backup'
firstMatrix.replaceWith(entryBackup)
entryBackup.content.append(firstMatrix)
root.insertAdjacentHTML('beforeend', `
  <h2 class="visually showcase-title"></h2>
  <section class="guide-shell" hidden></section>
  <section class="example-proposal" hidden aria-label="Guide example"><h2>Use this example?</h2><p></p>
    ${action('apply-example','Apply example','primary')}${action('keep-example','Keep my setup')}${action('undo-example','Undo example')}</section>
  <nav class="navigator" aria-label="${w.area}">
    <button type="button" data-do="prev" aria-label="${w.previous}">←</button>
    <button type="button" class="read-card" data-do="areas" aria-expanded="false"><strong></strong><span>${w.all}</span></button>
    <button type="button" data-do="next" aria-label="${w.next}">→</button>
  </nav>
  <div class="scene-book">
  <nav class="directory" id="area-directory" aria-label="${w.all}" hidden>
    <div class="directory-head"><strong>${w.all}</strong>
      <div class="directory-step">
        <button type="button" data-do="prev" aria-label="${w.previous}">←</button>
        <button type="button" data-do="next" aria-label="${w.next}">→</button>
      </div>
      ${action('close-areas',w.close)}
    </div>
    <div class="area-list"></div>
  </nav>
  <div class="field">
    <div class="mast">
      <div class="topic"></div><h2 id="decision-question"></h2>
      ${sliceControls()}
    </div>
    <div class="world">
      <div class="grips">${['left','right','up','down'].map((key,i) =>
        '<button type="button" class="grip ' + key + '" data-do="' + key + '" aria-label="' + w.turn[i] + '">' + ['←','→','↑','↓'][i] + '</button>').join('')}</div>
      <div class="map">
        <div class="orbit" aria-hidden="true"></div>
        <div class="rig" role="group" aria-label="${w.matrix}"></div>
        <div class="rails">${action('rows', w.rows)}${action('cols', w.cols)}</div>
      </div>
      <section class="edge-station" aria-label="Axis choices"></section>
    </div>
    <svg class="thread" aria-hidden="true"><path fill="none"/><circle r="3"/></svg>
    <aside><small></small><h3></h3><div class="conditions"></div><p></p><div class="next"></div><div class="audience-reading"></div></aside>
  </div>
  <section class="closeup" hidden></section>
  </div>
  <div class="bar">
    <div class="area-slot"></div>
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
    <nav class="lab-tools" aria-label="Decision tools" hidden></nav>
  </div>
  <nav class="showcase-strip" aria-label="${w.showControls}">
    ${action('exit','← ' + w.exit)}${action('up-level',w.return)}${action('dismiss',w.hideReading)}
    ${action('drawer',w.controls,'handle')}${action('snapshot',w.save,'primary')}
  </nav>
  <div class="snapshot-message" role="alert" hidden></div>
  <section class="drawer" id="decision-drawer" hidden>
    <div class="drawer-head"><h3></h3>${action('close', w.close)}</div>
    <form id="human-work" hidden>
      <div class="inputs">${fieldKeys.map(key => `<div><label for="review-${key}">${w[key]}</label>
        <input id="review-${key}" type="number" min="0" step="any"
          inputmode="decimal" required name="${key}" aria-describedby="error-${key}">
        <span class="error" id="error-${key}"></span></div>`).join('')}</div>
      <div class="result" aria-live="polite"></div>
      <p>In this example, a person checks a sample of AI replies before customers see them.</p>
      <div class="tools">${action('preset', w.trySlower)}${action('undo', w.undo)}${action('cancel', w.cancel)}
        <button type="submit" class="primary">${w.apply}</button></div>
      <details class="rack-notes"><summary>${shelfWords.costBasis}</summary>${methodText('labor')}</details>
    </form>
    <div class="showcase-rotation">
      <span>${w.rotate}</span>
      ${['left','right','up','down'].map((key,i)=>'<button type="button" aria-label="' + w.turn[i] + '" data-do="' + key + '">' + ['←','→','↑','↓'][i] + '</button>').join('')}
      ${action('toggle-layer',w.ideas)}
    </div>
    <div class="presentation-tools"></div>
    <label class="snapshot-options"><input type="checkbox" name="include-axes"> ${w.labeled}</label>
  </section>
  <div class="visually" role="status"></div>`)

get('[data-do=present]').setAttribute('aria-description',w.showcaseHint)
get('.handle').setAttribute('aria-expanded','false')
get('.handle').setAttribute('aria-controls','decision-drawer')
const rack = mountRack(get('form'), workLabels)
const originalCostBasis=get('.rack-notes').innerHTML
// Browsing changes the visible area. Only following a decision replaces its return path.
let paths = {}
function syncPaths(next) {
  const previous=paths
  paths=Object.fromEntries(Object.entries(next).map(([area,path])=>[area,path.map((step,i)=>{
    const local=previous[area]?.[i]
    return local?.area===step.area && local.outcome===step.outcome && local.comparison===step.comparison
      ? {...local,...step} : {side:0,...step}
  })]))
}
const incoming = () => paths[state.area] || []
const previousArea = () => incoming().at(-1)?.area || current().parent
const connectChoice = readingLine(get('.thread'))
const detailView = mountFocus(root, w, choose, {
  plan:()=>setupTurn(selection()),unit:activeUnit,
  enter:() => perform('child'),
  label:key => areas[key].label
}, () => {
  detailView.close()
  hideReading()
  draw()
  focusChoice()
  mainCube.burst(null,true)
})
const pairs = get('.pair-choices')
const extraReading=document.createElement('div')
extraReading.className='audience-reading'
get('.point-card').append(extraReading)
function chooseRole(role) { state.role=role;accept({type:'role',role});refreshReadings() }
const audienceViews=all('.audience-reading').map(host=>mountAudience(host,chooseRole))
function refreshReadings() {
  const example=walkthrough?.sample() && panel==='work'
  for (const update of audienceViews) update({area:state.area,face:current(),id:inspecting ?? selection(),role:state.role,
    work:example ? draft:state.work,workUnit:activeUnit(),planned:setupTurn(inspecting ?? selection()),combined:walkthrough?.sample()?undefined:allReviews?.reading})
}
pairs.querySelector('div').innerHTML = Object.entries(w.compareLabels).map(([id, label]) =>
  '<button type="button" data-pair="' + id + '">' + label + '</button>').join('')
const areaSelect = pick('area', w.area, Object.fromEntries(Object.entries(areas).map(([id, a]) => [id, a.label])))
const directory = get('.directory')
const areaList = get('.area-list')
areaList.innerHTML = areaIds.map(id => {
  const a = areas[id]
  return '<button type="button" data-destination="' + id + '"><strong>' + a.label +
    '</strong><span>' + a.prompt + '</span></button>'
}).join('')

function revealArea() {
  const target = areaList.querySelector('[aria-current=true]')
  if (directory.hidden || !target) return
  const box = areaList.getBoundingClientRect(), item = target.getBoundingClientRect()
  if (item.left < box.left || item.right > box.right) {
    areaList.scrollLeft += item.left - box.left - (box.width - item.width) / 2
  }
}

function showAreas(open, focus=true) {
  directory.hidden = !open
  root.classList.toggle('browsing',open)
  for (const control of all('[data-do=areas]')) {
    control.setAttribute('aria-expanded', String(open))
    control.setAttribute('aria-controls',directory.id)
  }
  if (open) revealArea()
  if (focus) {
    const target = open ? areaList.querySelector('[aria-current=true]') :
      all('[data-do=areas]').find(button=>button.offsetWidth)
    const nav = get('.navigator')
    const nearby = nav.getClientRects().length > 0
    target?.focus({preventScroll:nearby})
    if (open || nearby) {
      const top = nearby ? nav : get('.scene-book')
      const besideCube = nearby && open && getComputedStyle(get('.scene-book')).display === 'grid'
      if (besideCube || top.getBoundingClientRect().top < 0) top.scrollIntoView({block:'start'})
    }
  }
  requestAnimationFrame(thread)
}

const modeSelect = pick('mode', w.view, w.modes)
const projectionSelect = pick('projection','Projection',{cube:'Front-facing cube',isometric:'Isometric cube',square:'Square grid'})
get('.area-slot').innerHTML = areaSelect + action('areas', w.all)
get('.mode-slot').innerHTML = modeSelect + projectionSelect
get('.presentation-tools').innerHTML = areaSelect + action('areas', w.all, 'present-areas') + modeSelect + action('work',w.work) + action('guide',w.guide) +
  action('rows',w.rows) + action('cols',w.cols) + action('transpose', w.transpose) + action('flat',w.square)
for (const button of all('[data-do=work]')) {
  button.setAttribute('aria-expanded','false')
  button.setAttribute('aria-controls','human-work')
}
get('.presentation-tools').insertAdjacentHTML('beforeend',projectionSelect+'<div class="native-edges"></div>')
const edgeChoices=mountEdges(get('.edge-station'),get('.native-edges'),replacePair)
if (root.dataset.toolModule) {
  const toolbar=get('.lab-tools')
  toolbar.hidden=false
  toolbar.innerHTML=Object.keys(toolLabels).map(toolButton).join('')
  get('.presentation-tools').insertAdjacentHTML('beforeend',toolbar.innerHTML)
  get('.point-card .point-path').insertAdjacentHTML('beforeend',toolButton('field'))
  get('form .tools').insertAdjacentHTML('beforeend',toolButton('investment'))
}
const labelTurns = {}
const mainCube = mountSolid(get('.rig'),get('.mast .slice-tools'),{
  onTwist(move) {
    const items = matrix().cells
    labelTurns[keyOf()] = turnReadings(items.map(c=>c.id),labelTurns[keyOf()] ?? {},move)
    const values = paintMain(matrix(),move)
    updateEstimate()
    inspect(inspecting)
    mainCube.announce(move,values)
  },
  onReset() {
    delete labelTurns[keyOf()]
    paintMain(matrix(),{axis:'y',sign:1})
    updateEstimate()
    inspect(inspecting)
  },
  onSettle:()=>requestAnimationFrame(thread),
  onOrbit:move=>turn(move.axis === 'y' ? (move.sign>0 ? 'left' : 'right') : (move.sign>0 ? 'down' : 'up'),move.offset),
  onEdge:dir=>turn(dir)
})

function paintMain(view,move) {
  const entries = current()
  const order = Object.keys(entries.choices)
  const labels = labelTurns[keyOf()] || {}
  const values = view.cells.map(c=>{
    const type = labels[c.id]?.[0] ?? 0
    const {title,context} = outcomeReading(entries,c.id,type,setupTurn(c.id))
    return {kind:'tile',id:c.id,title,symbolId:activityKey(entries,c.id),reading:type,kicker:w.facet[type],tone:swatches[order.indexOf(c.id)],
      selected:c.id === selection(),description:(type ? c.title + '. ' + context+' ' : '') + c.conditions}
  })
  const edges = {}
  for(const [face,key] of [['top','up'],['right','right'],['left','left'],['bottom','down']]) {
    const target=areas[turnTarget(key)]
    const ids = Object.keys(target.choices)
    edges[face] = {key,label:target.short,paints:project(target).cells.map(c=>swatches[ids.indexOf(c.id)])}
  }
  mainCube.paint(values,edges,move,Object.values(labels).some(Boolean))
  return values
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

function draw(move) {
  const view = matrix()
  applyDesign(root, state.mode)
  if (footer && footer.dataset.theme !== state.mode) applyDesign(footer, state.mode)
  root.classList.toggle('flat', state.flat)
  root.dataset.projection = state.projection
  edgeChoices.update(state.area,state.comparison,state.layouts[keyOf()])
  root.classList.toggle('presenting', presenting)
  root.classList.toggle('open', Boolean(panel))
  get('.topic').textContent = current().label
  get('.read-card strong').textContent = current().short
  get('.read-card').setAttribute('aria-description',current().label)
  get('.present-areas').textContent = current().label + ' · ' + w.all
  for (const button of all('[data-destination]')) button.setAttribute('aria-current', String(button.dataset.destination === state.area))
  revealArea()
  pairs.hidden = state.area !== 'use'
  for (const btn of all('[data-pair]')) btn.setAttribute('aria-pressed',String(btn.dataset.pair === state.comparison))
  paintAxis('rows',view.y,w.rowOrder)
  paintAxis('cols',view.x,w.colOrder)
  readMatrix(view)
  get('#decision-question').textContent = current().prompt
  get('h2.showcase-title').textContent = current().prompt
  for (const grip of all('.grip')) grip.setAttribute('aria-label', w.open(areas[turnTarget(grip.dataset.do)].label))
  for (const control of all('[data-do=flat]')) control.textContent = state.flat ? w.cube : w.square
  all('select[data-pick]').forEach(el => { el.value = state[el.dataset.pick] })
  paintMain(view,move)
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
  const active=id ?? selection(), side=labelTurns[keyOf()]?.[active]?.[0]
  const reading=side && outcomeReading(current(),active,side,setupTurn(active))
  get('aside p').textContent = reading ? reading.title+' · '+reading.context : setupTurn(active)?.why ?? description
  const actions = (presenting && selection() ? action('open-selected',w.deeper,'primary') : '') + (next ? action('child', w.open(areas[next].short)) : '') +
    (parent ? action('parent',w.home(areas[parent].short)) : '') +
    (id !== undefined && id !== selection() ? action('select', w.use) : '')
  if (get('.next').innerHTML !== actions) get('.next').innerHTML = actions
  refreshReadings()
  requestAnimationFrame(thread)
}

function thread() {
  if (detailView.active() || presenting || !directory.hidden || get('.field').clientWidth < 760 || root.classList.contains('turning')) return
  const tile = get('.active [data-square="' + (inspecting ?? selection()) + '"]')
  get('.thread').toggleAttribute('hidden', !tile)
  if (!tile) return
  const b = get('aside').getBoundingClientRect(), box = get('.field').getBoundingClientRect()
  const anchor = tile.querySelector('.wire-origin').getBoundingClientRect()
  const x = anchor.x - box.left, y = anchor.y - box.top
  const end = b.left - box.left, bottom = b.top + 12 - box.top
  connectChoice(keyOf() + '/' + tile.dataset.square,x,y,
    `M${x} ${y} C${x + 48} ${y},${end - 52} ${bottom},${end} ${bottom}`)
}

let entrySide = 0
let outgoing
function depart(stage,tile) {
  const origin=tile?.getBoundingClientRect()
  if (!origin?.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return {}
  const old=stage.cloneNode(true),rect=stage.getBoundingClientRect(),base=root.getBoundingClientRect()
  const shell=document.createElement('div')
  shell.className='leaving-cube';shell.inert=true;shell.setAttribute('aria-hidden','true')
  for(const node of old.querySelectorAll('[id]')) node.removeAttribute('id')
  old.classList.remove('rig','active','point-grid','steering','rolling')
  const computed=getComputedStyle(stage)
  for(const name of ['--size','--yaw','--tilt','--scale']) old.style.setProperty(name,computed.getPropertyValue(name))
  Object.assign(shell.style,{left:rect.left-base.left+'px',top:rect.top-base.top+'px',width:rect.width+'px',height:rect.height+'px'})
  shell.append(old)
  return {origin,play() {
    outgoing=shell;root.append(shell)
    const leave=shell.animate([{opacity:.8,transform:'scale(1)'},{opacity:0,transform:'translateX(-12%) scale(.84)'}],
      {duration:260,easing:'ease-out',fill:'forwards'})
    leave.finished.then(()=>shell.remove(),()=>shell.remove())
  }}
}
function browse(key, side = 0, followingEdge = false, motion) {
  outgoing?.remove();outgoing=undefined
  hideReading()
  const from = position()
  const previous = state.area
  detailView.close()
  entrySide = side
  const home = areas[key].parent || key
  const target = homes.indexOf(home)
  state.area = key
  let turn = motion
  if (!turn && !followingEdge && from !== target) {
    const vertical = target>=4 || from>=4
    turn = vertical ? {axis:'x',sign:target===4 || from===5 ? -1 : 1,half:from>=4 && target>=4}
      : {axis:'y',sign:(target-from+4)%4===3 ? 1 : -1,half:Math.abs(target-from)===2}
  }
  if (!turn && !followingEdge && previous!==key) turn={axis:'y',sign:areas[key].parent ? -1 : 1}
  // Guide turns use the same face projection as a button turn on touch screens.
  draw(turn && walkthrough?.sample() ? {...turn,byButton:true} : turn)
  if (!followingEdge) accept({type:'browse',area:key})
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

function turn(key,offset=0,byButton=false) {
  const side = position() < 4 ? position() : entrySide
  const axis = key === 'left' || key === 'right' ? 'y' : 'x'
  const sign = key === 'left' || key === 'down' ? 1 : -1
  browse(turnTarget(key),side,false,{axis,sign,offset,byButton})
}

function updateEstimate() {
  const descriptor=activeUnit()
  for (const key of fieldKeys) get('label[for=review-'+key+']').textContent=workLabels[key]
  get('#human-work > p').textContent=descriptor ? 'Estimate the paid time needed to check '+descriptor.unit+'.' : 'In this example, a person checks a sample of AI replies before customers see them.'
  const notes=get('.rack-notes')
  if (Boolean(descriptor)!==Boolean(notes.dataset.scenario)) {
    if (descriptor) {
      notes.dataset.scenario='true'
      notes.innerHTML='<summary></summary><p></p>'
      notes.querySelector('summary').textContent=shelfWords.costBasis
      notes.querySelector('p').textContent='Divide monthly checks by checks per paid hour, then multiply the hours by the loaded hourly cost. Include escalation and rework separately. Compare required hours with funded time.'
    } else { delete notes.dataset.scenario; notes.innerHTML=originalCostBasis }
  }
  rack.refresh()
  const result = estimate(draft,descriptor)
  for (const name of fieldKeys) {
    const input = get('[name=' + name + ']')
    const n=draft[name]
    const invalid = !Number.isFinite(n) || n>Number.MAX_SAFE_INTEGER || (name==='pace' ? n<=0 : n<0)
    input.setAttribute('aria-invalid',String(invalid))
    get('#error-' + name).textContent = invalid ? (name === 'pace' ? workLabels.needPace : w.needAmount) : ''
  }
  const preview = !result.invalid && panel === 'work' && fieldKeys.some(k => draft[k] !== state.work[k])
  const {unit, total, reading} = preview ? result : estimate(state.work,descriptor)
  const combined=walkthrough?.sample()?undefined:allReviews
  const leading = (preview ? w.preview + ' · ' : '')+(combined?'First check · ':'')
  const line = get('.result')
  if (result.invalid) {
    line.textContent = result.time ? w.costPending(result.time) :
      fieldKeys.filter(k => get('[name=' + k + ']').getAttribute('aria-invalid') === 'true')
        .map(k => workLabels[k] + ' · ' + get('#error-' + k).textContent).join(' ')
  } else line.textContent = leading + unit + ' · ' + reading
  if (preview) {
    const change = document.createElement('strong')
    change.textContent = reviewChange(state.work, draft, descriptor)
    line.prepend(change)
  }
  if (combined) {
    const all=document.createElement('p')
    all.textContent=combined.reading
    line.append(all)
  }
  get('button[type=submit]').disabled = Boolean(result.invalid)
  get('[data-do=undo]').hidden = !prior
  const review = get('.active [data-square=review] .amount')
  if (review) {
    const price = combined && !preview ? combined.amount : total===undefined ? 'Estimate open' : leading + w.perMonth(total)
    review.textContent = labelTurns[keyOf()]?.review?.[0] ? '' : price
    detailView.setCost(w.sample + ' · ' + price)
  }
}

function show(key,quiet=false) {
  rack.endGesture()
  panel = key
  get('.handle').setAttribute('aria-expanded',String(Boolean(panel)))
  get('.drawer').hidden = !key
  if (!key && presenting && !directory.hidden) showAreas(false,false)
  root.classList.toggle('open', Boolean(key))
  get('.drawer-head h3').textContent = key === 'controls' ? w.showControls : w.sample
  get('form').hidden = key !== 'work'
  for (const button of all('[data-do=work]')) button.setAttribute('aria-expanded',String(key === 'work'))
  if (key === 'work') fieldKeys.forEach(k => {get('[name=' + k + ']').value = Number.isFinite(draft[k]) ? draft[k] : ''})
  updateEstimate()
  refreshReadings()
  if (quiet) return
  if (key) {
    const drawer = get('.drawer')
    get('[data-do=close]').focus({preventScroll:true})
    if (key === 'work') {
      drawer.scrollTop = 0
      const cube = get(detailView.active() ? '.point-grid' : '.rig').getBoundingClientRect()
      window.scrollBy({top:cube.top + (cube.height - drawer.getBoundingClientRect().top) / 2})
    } else if (drawer.getBoundingClientRect().bottom > window.innerHeight)
      drawer.scrollIntoView({block:'nearest'})
  }
  else get(presenting ? '.handle' : '[data-do=' + (lastTool === 'work' ? 'work' : 'guide') + ']').focus()
  requestAnimationFrame(thread)
}

function hideReading() {
  root.classList.remove('show-reading')
  get('.snapshot-message').hidden=true
}

function showcaseSelect(id) {
  if (id === selection() && root.classList.contains('show-reading')) { hideReading(); return }
  state.selections[keyOf()] = id
  accept({type:'select',outcome:id})
  for(const button of all('.rig [data-square]')) button.setAttribute('aria-pressed',String(button.dataset.square===id))
  inspect()
  readMatrix(matrix())
  root.classList.add('show-reading')
  get('[role=status]').textContent=choice()[0] + '. ' + choice()[1]
}

async function saveImage() {
  const button = get('[data-do=snapshot]')
  if (button.disabled) return
  const zoom = detailView.active()
  const stage = get(zoom ? '.point-grid' : '.rig')
  const include = get('[name=include-axes]').checked
  const view = matrix()
  const axes = [view.x,view.y].map(a=>a.label + ' · ' + a.endpoints.map(pair=>pair[1]).join(' → ')).join('     /     ')
  const title = zoom ? current().prompt + ' · ' + get('.focus-name h2').textContent : current().prompt
  const question = [activeUnit()?.name,activeUnit()?.policy,title].filter(Boolean).join(' · ')
  const context = zoom ? selectedInfo()?.conditions : axes
  const note = get('.snapshot-message')
  note.hidden=true
  button.disabled=true
  button.textContent=w.saving
  try {
    await saveSnapshot(stage,include ? question : '',include ? context : '')
    get('[role=status]').textContent=w.saved
  } catch (error) {
    note.textContent=error.name==='AbortError' ? w.exportChanged : w.exportError
    note.hidden=false
  } finally {
    button.disabled=false
    button.textContent=w.save
  }
}

let lastTool = 'work'
let exampleDraft,exampleUndo,exampleRevision
function scenarioStamp() {
  return JSON.stringify([state.area,state.comparison,state.role,state.selections,state.layouts,state.work])
}
function proposeExample(sample) {
  const draftWork=sample.panel==='work' ? sample.draft : sample.state.work
  const face=sample.state.area==='use'?comparisons[sample.state.comparison]:areas[sample.state.area]
  exampleDraft={area:sample.state.area,pair:sample.state.comparison,outcome:sample.state.selections[sample.state.area==='use'?sample.state.comparison:sample.state.area],
    turns:sample.turns,role:sample.state.role,work:{...draftWork},snapshot:{
      area:sample.state.area,comparison:sample.state.comparison,selections:sample.state.selections,layouts:sample.state.layouts,
      paths:sample.paths,role:sample.state.role,work:{...draftWork}}}
  exampleRevision=scenarioStamp()
  const box=get('.example-proposal')
  box.hidden=false
  get('[data-do=keep-example]').textContent='Keep my setup'
  box.querySelector('h2').textContent='Use this example?'
  box.querySelector('p').textContent=face.label+' · '+(face.choices[exampleDraft.outcome]?.[0] || face.prompt)+' · '+(estimate(draftWork).reading || 'Reply checking assumptions open')+'. Your current setup stays active until you apply the example.'
  for(const b of box.querySelectorAll('button')) b.hidden=b.dataset.do==='undo-example'
  box.querySelector('button').focus()
}
function useExample() {
  const p=exampleDraft,box=get('.example-proposal')
  if (!p) return
  if(scenarioStamp()!==exampleRevision) {
    box.querySelector('p').textContent='Your decision changed. Open the Guide again to compare this example with the new setup.'
    get('[data-do=apply-example]').hidden=true;return
  }
  if (estimate(p.work).invalid) {box.querySelector('p').textContent='Open Human work in the example and enter a valid reply checking pace and rate.';return}
  exampleUndo=keepSetup()
  const result={snapshot:p.snapshot,handled:false,ok:false,message:''}
  root.dispatchEvent(new CustomEvent('decision-adopt',{detail:result}))
  if (result.handled && !result.ok) {box.querySelector('p').textContent=result.message;return}
  if (!result.handled) {
    decisionScene.restore(p.snapshot)
  }
  // Show the labels from the example on this face. Undo restores the visitor’s previous turns.
  labelTurns[keyOf()]=p.turns[keyOf()] || {}
  detailView.close();draft={...p.work};draw()
  if (panel==='work') show('work',true)
  exampleDraft=undefined;exampleRevision=scenarioStamp()
  box.querySelector('h2').textContent='Example applied'
  box.querySelector('p').textContent=current().prompt+' '+(estimate(state.work).reading || '')
  get('[data-do=apply-example]').hidden=true
  get('[data-do=keep-example]').textContent='Done'
  get('[data-do=undo-example]').hidden=false
  get('[data-do=undo-example]').focus()
}
function perform(key) {
  if (key==='apply-example') useExample()
  if (key==='undo-example' && exampleUndo) {
    if (scenarioStamp()!==exampleRevision) {
      get('.example-proposal p').textContent='The decision changed after the example was applied. Your later edits are still in place.'
      get('[data-do=undo-example]').hidden=true;return
    }
    const result={undo:true,handled:false,ok:false,message:''}
    root.dispatchEvent(new CustomEvent('decision-adopt',{detail:result}))
    if(result.handled && !result.ok) {get('.example-proposal p').textContent=result.message;return}
    returnSetup(exampleUndo);exampleUndo=undefined
    get('.example-proposal').hidden=true;get('[data-do=guide]').focus()
  }
  if (key==='keep-example') {exampleDraft=exampleUndo=undefined;get('.example-proposal').hidden=true;get('[data-do=guide]').focus()}
  if (key === 'next' || key === 'prev') {
    const offset = key === 'next' ? 1 : -1
    browse(areaIds[(areaIds.indexOf(state.area) + offset + areaIds.length) % areaIds.length])
  }
  if (key === 'areas') showAreas(directory.hidden)
  if (key === 'close-areas') showAreas(false)
  if (['left','right','up','down'].includes(key)) turn(key,0,true)
  if (key === 'flat') { state.flat = !state.flat; state.projection=state.flat ? 'square':'cube';draw() }
  if (['rows','cols','transpose'].includes(key)) {
    state.layouts[keyOf()] = rearrange(state.layouts[keyOf()], key)
    accept({type:'reorder',axis:key})
    draw({axis:key === 'rows' ? 'x' : key === 'cols' ? 'y' : 'diagonal',half:true,sign:1,opposed:key !== 'transpose'})
    const {x, y} = matrix()
    const say = axis => w.announceAxis(axis.label, ...axis.endpoints.map(([,v]) => v))
    get('[role=status]').textContent = [say(x), say(y), choice()?.[0]].filter(Boolean).join('. ')
  }
  if (key === 'select' && inspecting !== undefined) {
    choose(inspecting)
  }
  if (key === 'child' || key === 'parent') {
    const destination = key === 'parent' ? previousArea() : choice()?.[2]
    if (destination) {
      const stage=detailView.active()?get('.point-grid'):get('.rig')
      const tile=detailView.active()?stage.querySelector('.pin[aria-pressed=true]')||stage:stage.querySelector('[data-square="'+(inspecting??selection())+'"]')||stage
      const transition=depart(stage,tile)
      let side = 0
      if (key === 'child') {
        state.selections[keyOf()] = inspecting ?? selection()
        paths[destination] = [...incoming(), {
          area:state.area, side:entrySide, comparison:state.comparison, outcome:selection(),
          layout:state.layouts[keyOf()], turns:labelTurns[keyOf()], split:mainCube.isOpen()
        }]
      } else if (incoming().length) {
        const parent = incoming().at(-1)
        paths[destination] = incoming().slice(0,-1)
        side = parent.side
        if (destination === 'use') state.comparison = parent.comparison
        const id = destination === 'use' ? state.comparison : destination
        state.selections[id] = parent.outcome
        state.layouts[id] = parent.layout
        labelTurns[id] = parent.turns
        mainCube.explode(parent.split,false)
      }
      const command = key === 'parent' ? {type:'return'} : {type:'visit',outcome:selection()}
      browse(destination,side,true)
      accept(command)
      focusChoice()
      mainCube.burst(transition.origin,key==='parent')
      transition.play?.()
    }
  }
  if (key === 'present' || key === 'exit') {
    if (!directory.hidden) showAreas(false)
    presenting = key === 'present'
    hideReading()
    show('')
    draw()
    const target = presenting ? get('.handle') : get('[data-do=present]')
    target.focus({preventScroll:true})
    if (root.getBoundingClientRect().top < 0) root.scrollIntoView({block:'start'})
  }
  if (key === 'snapshot') saveImage()
  if (key === 'up-level') { hideReading(); detailView.back() }
  if (key === 'toggle-layer') { hideReading(); detailView.flip() }
  if (key === 'open-selected' && selection()) { hideReading(); choose(selection()) }
  if (key === 'dismiss') {
    hideReading()
    const origin = detailView.active() ? get('.pin[aria-pressed=true]') : activeTile()
    origin?.focus({preventScroll:true})
  }
  if (key === 'guide') {
    if (guideHost.hidden) openGuide()
    else if (walkthrough) walkthrough.close()
    else closeGuideLoading()
  }
  if (key === 'retry-guide') openGuide(requestedQuestion,requestedDemo)
  if (key === 'close-guide-loading') closeGuideLoading()
  if (key === 'work') {
    lastTool = key
    if (panel === 'work' && presenting) {
      show('controls',true)
      get('.presentation-tools [data-do=work]').focus()
    } else show(panel === 'work' ? '' : key)
  }
  if (key === 'drawer') show(panel ? '' : 'controls')
  if (key === 'close') show('')
  if (key === 'preset') { draft.pace = 16; get('[name=pace]').value = 16; updateEstimate() }
  if (key === 'cancel') { draft = {...state.work}; show('') }
  if (key === 'undo' && prior) {
    state.work = prior; prior = undefined; draft = {...state.work}
    accept({type:'work',work:{...state.work}})
    show('work')
  }
}

function choose(id, source, commit=true) {
  // Read the old geometry before hiding it. The new face and its parked peers own all interaction.
  mainCube.cancel()
  const pieces = Object.fromEntries(all('.rig .tile').map(t => [t.dataset.square,t.getBoundingClientRect()]))
  const start = source?.getBoundingClientRect() ?? pieces[id]
  const colors = Object.fromEntries(Object.keys(current().choices).map((key,i) => [key,swatches[i]]))
  const parked = detailView.active() ? null : pieces
  detailView.close()
  state.selections[keyOf()] = id
  draw()
  if(commit)accept({type:'select',outcome:id})
  detailView.open(current(),matrix(),id,colors,start,parked)
}

function replacePair(pair, layout) {
    detailView.close()
    state.comparison = pair
    if (layout) state.layouts[pair]=layout
    accept({type:'replace',pair,...(layout ? {layout} : {})})
    pairs.open = false
    draw()
    get('[role=status]').textContent = current().prompt + ' ' + (choice()?.[0] || w.previewChoice)
}
root.addEventListener('click', e => {
  const button = e.target.closest('button')
  if (button?.dataset.pair) {
    replacePair(button.dataset.pair)
    get('.rails [data-do=cols]').focus()
  }
  else if (button?.dataset.destination) {
    browse(button.dataset.destination)
    button.focus({preventScroll:true})
  }
  else if (button?.matches('[data-square]')) {
    if (presenting) showcaseSelect(button.dataset.square)
    else choose(button.dataset.square,button)
  }
  else if (button?.dataset.tool) {
    if (walkthrough?.sample()) { get('[role=status]').textContent='Return to your setup or use this example before opening a decision tool.';return }
    button.dispatchEvent(new CustomEvent('decision-tool',{bubbles:true,detail:{id:button.dataset.tool,opener:button}}))
  }
  else if (button?.dataset.do) perform(button.dataset.do)
  else if (!button && presenting && e.target.closest('.world,.zoom-box')) hideReading()
})
root.addEventListener('change', e => {
  if (e.target.dataset.pick === 'area') browse(e.target.value)
  if (e.target.dataset.pick === 'mode') { state.mode = e.target.value; draw() }
  if (e.target.dataset.pick === 'projection') { state.projection=e.target.value;state.flat=state.projection==='square';draw() }
})
root.addEventListener('focusin', e => {
  if (!presenting && !root.classList.contains('following') && e.target.matches('.active .tile')) inspect(e.target.dataset.square)
})
root.addEventListener('pointerover', e => {
  if (!presenting && !root.classList.contains('following') && !drag && !mainCube.moving() && e.pointerType === 'mouse' && e.target.matches('.active .tile')) inspect(e.target.dataset.square)
})
get('.field').addEventListener('pointerleave', e => {
  // A touch release can leave the field before the browser dispatches its click.
  if (!presenting && e.pointerType === 'mouse' && !get('aside').contains(document.activeElement)) inspect()
})
root.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if (walkthrough?.escape() || closeGuideLoading()) {e.preventDefault();return}
  if (!directory.hidden) {
    showAreas(false)
  }
  else if (e.target.closest('details[open]')) {
    const details = e.target.closest('details')
    details.open = false
    details.querySelector('summary').focus()
  }
  else if (drag) {stopDrag(true);e.preventDefault()}
  else if (e.target.closest('.edge-station') && edgeChoices.escape()) e.preventDefault()
  else if (mainCube.abort() || detailView.abort()) e.preventDefault()
  else if (panel==='work' && presenting) perform('work')
  else if (panel) show('')
  else if (presenting && root.classList.contains('show-reading')) perform('dismiss')
  else if (presenting) perform('exit')
  else if (detailView.active()) detailView.escape()
  else inspect()
})
get('form').addEventListener('input', e => {
  if (!fieldKeys.includes(e.target.name)) return
  draft[e.target.name] = e.target.valueAsNumber
  updateEstimate()
  if (walkthrough?.sample()) refreshReadings()
})
get('form').addEventListener('submit', e => {
  e.preventDefault()
  prior = state.work
  state.work = {...draft}
  accept({type:'work',work:{...state.work}})
  refreshReadings()
  show('')
  get('[role=status]').textContent = estimate(state.work,activeUnit()).reading
})

const demoAreas = {openAreas:'use',models:'model',slice:'model',restoreSlice:'model',data:'data',grounding:'retrieval'}
const demoArea = step=>step.area || demoAreas[step.id] || (step.tour.id==='release' ? 'delivery':'use')
const demoChoice = {model:'reserve',data:'combine',retrieval:'cite',delivery:'reviewChange'}
const usesRack = step=>step.tour.id==='work' && step.id!=='basis'
function replaceTurns(turns) {
  for (const id of Object.keys(labelTurns)) delete labelTurns[id]
  Object.assign(labelTurns,turns)
}

function keepSetup() {
  return structuredClone({
    state, draft, prior, paths, entrySide, turns:labelTurns, split:mainCube.isOpen(), focus:detailView.capture(),
    panel, presenting, reading:root.classList.contains('show-reading'), browsing:!directory.hidden,
    caption:get('[name=include-axes]').checked, filter:get('.method-filter').value,
    method:get('.method-bank [aria-pressed=true]')?.dataset.method, instrument:get('.inputs').scrollLeft,
    panels:all('.arrange > details').map(d=>d.open)
  })
}

function returnSetup(saved) {
  sampleUnit=undefined
  restoring=true
  try {
  detailView.close()
  mainCube.abort()
  Object.assign(state,saved.state)
  draft=saved.draft
  prior=saved.prior
  presenting=saved.presenting
  paths=saved.paths
  entrySide=saved.entrySide
  replaceTurns(saved.turns)
  mainCube.explode(saved.split,false)
  showAreas(false,false)
  draw()
  if (saved.focus && selection()) {
    choose(selection())
    detailView.restore(saved.focus)
  }
  show(saved.panel,true)
  showAreas(saved.browsing,false)
  root.classList.toggle('show-reading',saved.reading)
  get('[name=include-axes]').checked=saved.caption
  all('.arrange > details').forEach((d,i)=>{d.open=saved.panels[i]})
  if(saved.method) detailView.read(saved.method)
  get('.method-filter').value=saved.filter
  get('.method-filter').dispatchEvent(new Event('input'))
  get('.inputs').scrollLeft=saved.instrument
  requestAnimationFrame(thread)
  } finally { restoring=false }
}

function demonstrate(step) {
  const target=demoArea(step)
  const zoom=step.tour.id==='release' && step.id!=='delivery'
  const here=state.area===target && selection()==='reviewChange' && detailView.active()
  const priorArea=state.area
  const turned=priorArea==='model' && Boolean(labelTurns.model?.call?.[0])
  const mode=state.mode
  presenting=false
  hideReading()
  show('',true)
  for(const pane of all('.arrange > details')) pane.open=false
  Object.assign(state,structuredClone(initial),{area:priorArea,mode,role:step.id==='estimate'?'business':'engineering'})
  paths={}
  sampleUnit=step.unit
  if (step.turn) {
    state.work={...step.work}
    if(target==='use')state.comparison=step.turn.pair
    state.selections[step.turn.pair]=step.turn.outcome
  } else if (demoChoice[target]) state.selections[target]=demoChoice[target]
  draft={...state.work}
  prior=undefined
  replaceTurns({})
  mainCube.explode(false,false)
  showAreas(step.tour.id==='areas',false)
  if (!zoom || !here || step.id==='review' || detailView.capture()?.split || detailView.capture()?.layer) {
    if (step.id==='slice' || step.id==='restoreSlice') {
      const reveal=step.id==='slice'
      const move={...sliceTurn('top',reveal?1:-1),byButton:true}
      const ids=project(areas.model).cells.map(c=>c.id)
      const shifted=turnReadings(ids,{},sliceTurn('top'))
      // A direct seek can enter on either side of the turn. Start from the matching face.
      if(priorArea!=='model' || turned===reveal) {
        if(!reveal)labelTurns.model=shifted
        browse('model',0,true)
      }
      labelTurns.model=reveal?shifted:{}
      browse('model',0,false,move)
    } else browse(target)
    if(zoom) choose('reviewChange')
  } else state.selections.delivery='reviewChange'
  if (zoom) detailView.showExample(step.id)
  if (usesRack(step)) {
    if (step.id!=='rack') draft.pace=16
    show('work',true)
    const strip=get('.inputs')
    const instrument=get('[name=pace]').parentElement
    strip.scrollLeft=instrument.offsetLeft-(strip.clientWidth-instrument.clientWidth)/2
  }
}

function demoReady(step) {
  if (state.area!==demoArea(step)) return false
  if (step.turn) return keyOf()===step.turn.pair && selection()===step.turn.outcome
  if (step.id==='slice' || step.id==='restoreSlice') return selection()==='reserve' && Boolean(labelTurns.model?.reserve?.[0])===(step.id==='slice')
  if (step.tour.id==='areas') return !directory.hidden && get('.area-list [aria-current=true]')?.dataset.destination===state.area
  if (usesRack(step)) return panel==='work' && draft.pace===(step.id==='rack' ? 20 : 16)
  if (step.tour.id!=='release' || step.id==='delivery') return !detailView.active()
  const closeup=detailView.capture()
  if (!closeup || selection()!=='reviewChange') return false
  if (step.id==='implementation' || step.id==='harness') return closeup.level===(step.id==='implementation'?'release':'harness')
  return !closeup.level && (step.id==='review' || closeup.held && closeup.pinned==='release')
}
const guideHost = get('.guide-shell')
const guideButtons = all('[data-do=guide]')
const showGuideLoading = open => {
  guideHost.hidden = !open
  for (const button of guideButtons) button.setAttribute('aria-expanded', String(open))
}
guideHost.id = 'walkthrough'
guideHost.setAttribute('aria-label', w.guide)
for (const button of guideButtons) button.setAttribute('aria-controls', guideHost.id)
showGuideLoading(false)

function closeGuideLoading() {
  if (walkthrough || guideHost.hidden) return false
  showGuideLoading(false)
  guideOpener?.focus({preventScroll:true})
  return true
}

function startGuide() {
  if (requestedDemo) return walkthrough.openDemo(requestedDemo)
  return requestedQuestion ? walkthrough.openQuestion(requestedQuestion) : walkthrough.open()
}

function openGuide(question = '',demo) {
  requestedQuestion=question
  requestedDemo=demo
  if (walkthrough) return startGuide()
  if (guideHost.hidden) guideOpener = guideButtons.find(button => button.getClientRects().length)
  showGuideLoading(true)
  if (guideLoading) return
  guideHost.innerHTML = `<div class="invitation">
    <p role="status"><turning-cube></turning-cube>${w.guideLoading}</p>
    <div class="guide-actions">${action('close-guide-loading', w.close)}</div>
  </div>`
  const url = new URL(root.dataset.guideModule || './guide.mjs', document.baseURI)
  // Give a failed module address a fresh browser module-map key on retry.
  if (guideAttempt > 0) url.searchParams.set('retry', String(guideAttempt))
  guideAttempt++
  guideLoading = import(/* @vite-ignore */ url.href).then(({mountGuide}) => {
    const open = !guideHost.hidden
    showGuideLoading(false)
    walkthrough = mountGuide(root, {capture:keepSetup,restore:returnSetup,receive:demonstrate,matches:demoReady,propose:proposeExample})
    if (open) startGuide()
  }).catch(() => {
    guideHost.innerHTML = `<div class="invitation">
      <p role="alert">${w.guideUnavailable}</p>
      <div class="guide-actions">${action('retry-guide', w.retry)}${action('close-guide-loading', w.close)}</div>
    </div>`
  }).finally(() => { guideLoading = undefined })
}

const grips = get('.grips')
let canceledGrip
function stopDrag(consumeClick=false) {
  const last = drag
  if (last && consumeClick) canceledGrip=last.el
  drag = undefined
  root.classList.remove('dragging')
  if (last?.el.hasPointerCapture(last.id)) last.el.releasePointerCapture(last.id)
  mainCube.preview('y',0,0)
}
grips.addEventListener('pointerdown', e => {
  canceledGrip=undefined
  if (drag || !e.isPrimary || e.button !== 0 || !e.target.matches('.grip')) return stopDrag()
  drag = {el:e.target, id:e.pointerId, x:e.clientX, y:e.clientY, delta:0}
  e.target.setPointerCapture(e.pointerId)
})
grips.addEventListener('click',e=>{
  if (e.detail && canceledGrip===e.target.closest('.grip')) {
    e.preventDefault();e.stopPropagation();canceledGrip=undefined
  }
},true)
grips.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return
  const horizontal = ['left','right'].includes(drag.el.dataset.do)
  const delta = horizontal ? e.clientX - drag.x : e.clientY - drag.y
  if (Math.abs(delta) < 5 && !drag.moved) return
  drag.moved = true
  drag.delta = delta
  root.classList.add('dragging')
  drag.angle = (horizontal ? 1 : -1) * 68 * Math.tanh(delta / 115)
  mainCube.preview(horizontal ? 'y' : 'x',0,drag.angle)
})
grips.addEventListener('pointerup', e => {
  if (e.pointerId !== drag?.id) return
  const {moved,delta,el,angle} = drag
  stopDrag()
  if (!moved) return
  const suppress = ev => ev.stopPropagation()
  el.addEventListener('click', suppress, {once:true})
  setTimeout(() => el.removeEventListener('click', suppress), 0)
  if (Math.abs(delta) > 32) turn(['left','right'].includes(el.dataset.do) ? (delta < 0 ? 'right' : 'left') : (delta < 0 ? 'down' : 'up'),angle)
})
for (const event of ['lostpointercapture','pointercancel']) grips.addEventListener(event, () => { if (drag) stopDrag(true) })
showAreas(false,false)
new ResizeObserver(() => { if (drag) stopDrag(true); revealArea(); thread() }).observe(get('.field'))
let resizeFrame
function keepFieldVisible() {
  cancelAnimationFrame(resizeFrame)
  resizeFrame=requestAnimationFrame(()=>{
    const field=document.activeElement
    if (panel==='work' && field?.matches('#human-work input') && field.getClientRects().length) {
      const rect=field.getBoundingClientRect(),height=window.visualViewport?.height || window.innerHeight
      const strip=get('.inputs').getBoundingClientRect()
      if (rect.top<get('.drawer-head').getBoundingClientRect().bottom || rect.bottom>height ||
          rect.left<strip.left || rect.right>strip.right) field.scrollIntoView({block:'nearest',inline:'center'})
    }
  })
}
window.addEventListener('resize',keepFieldVisible,{passive:true})
window.visualViewport?.addEventListener('resize',keepFieldVisible,{passive:true})
draw()
markOffsiteLinks(document.body)
get('header .tools').removeAttribute('inert')
entryBackup.remove()
if (resumeChoice) activeTile().focus({preventScroll:true})
revealCube()

function revealCube() {
  const tiles = document.querySelector('.opening-tiles')
  if (!tiles) return
  if (tiles.hidden || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return tiles.remove()
  tiles.classList.add('flutter')
  const fallback = setTimeout(() => tiles.remove(), 850)
  tiles.addEventListener('animationend', event => {
    if (event.target !== tiles) return
    clearTimeout(fallback)
    tiles.remove()
  })
}

// The DOM owns camera motion and unfinished input. The scenario owns accepted decisions.
export const decisionScene = {
  align(snapshot) {
    syncPaths(snapshot.paths)
    const pair=snapshot.area==='use'?snapshot.comparison:snapshot.area
    const identity=unitKey(snapshot)
    if(state.area!==snapshot.area || state.comparison!==snapshot.comparison || selection()!==snapshot.selections[pair] || identity!==setupIdentity || fieldKeys.some(k=>!Object.is(state.work[k],snapshot.work[k]))) this.restore(snapshot)
  },
  subscribe(listener) {
    subscribers.add(listener)
    // The opening cube shows defaults until the session reads a shared decision.
    // Only replay those early gestures for a visitor starting their own decision.
    const queued = pendingCommands.splice(0)
    if (!location.hash.startsWith('#scenario=')) for (const command of queued) listener(command)
    return ()=>subscribers.delete(listener)
  },
  restore(snapshot) {
    const followInitialChoice=setupIdentity===undefined && document.activeElement===activeTile()
    const changedFace = state.area !== snapshot.area || state.comparison !== snapshot.comparison ||
      selection() !== snapshot.selections[snapshot.area==='use' ? snapshot.comparison : snapshot.area]
    const identity=unitKey(snapshot)
    const changedUnit=identity!==setupIdentity
    restoring = true
    try {
      if (walkthrough?.sample()) walkthrough.close()
      if (changedUnit) {
        rack.endGesture()
        // Back and Undo can switch from receipts to invoices. Keep unfinished
        // inputs and turned labels in this tab with the policy they describe.
        if(setupIdentity!==undefined) {
          const edits=fieldKeys.filter(k=>!Object.is(draft[k],state.work[k]))
          localEdits.set(setupIdentity,{edits:Object.fromEntries(edits.map(k=>[k,draft[k]])),turns:{...labelTurns}})
        }
        const saved=localEdits.get(identity)
        draft={...snapshot.work,...saved?.edits}
        replaceTurns(saved?.turns ?? {})
        localEdits.delete(identity)
      }
      workUnit=snapshot.workUnit
      setupIdentity=identity
      if (changedFace) { detailView.close(); hideReading(); mainCube.cancel() }
      if(!changedUnit)for (const key of fieldKeys) if (Object.is(draft[key],state.work[key])) draft[key]=snapshot.work[key]
      Object.assign(state,{area:snapshot.area,comparison:snapshot.comparison,role:snapshot.role || state.role,selections:{...snapshot.selections},
        layouts:structuredClone(snapshot.layouts),work:{...snapshot.work}})
      syncPaths(snapshot.paths)
      prior=undefined
      if (panel==='work') for (const key of fieldKeys) if (changedUnit || Object.is(draft[key],state.work[key])) get('[name='+key+']').value=Number.isFinite(draft[key])?draft[key]:''
      draw()
      if(followInitialChoice && changedFace)focusChoice()
    } finally { restoring = false }
  },
  describe() {
    const view=matrix(), cell=view.cells.find(c=>c.id===selection())
    return {area:state.area,comparison:keyOf(),outcomeId:selection(),activityId:detailView.method(),outcome:cell?.title || current().label,
      question:current().prompt,conditions:cell?.conditions || '',work:{...state.work},presenting,persona:audiences[state.role],role:state.role,
      path:[...incoming().map(step=>areas[step.area].label),current().label],
      axes:[view.x,view.y].map(axis=>({label:axis.label,endpoints:axis.endpoints.map(([,label])=>label)})),
      matrixRows:view.cells.map(c=>({row:view.y.endpoints[c.row-1][1],column:view.x.endpoints[c.column-1][1],outcome:c.title,selected:c.id===selection()}))}
  },
  caseActivity(method) {
    const route=detailView.reading()
    if(!method || route?.terms==='general')return
    return setupTurn(selection())?.activities[method]
  },
  engineeringReading(method) {
    const outcome=selection()
    if(method && (!outcome || !examplesFor(current(),outcome)?.some(row=>row[2]===method)))return null
    return {topic:guideTopic(state.area,outcome,method),...(method?{method}:{})}
  },
  showDemo(request) {
    if (request) {
      openGuide('',request)
      if(!walkthrough) {
        get('.guide-shell [data-do=close-guide-loading]')?.focus({preventScroll:true})
        root.scrollIntoView({block:'start'})
      }
    } else if (!guideHost.hidden) {
      if (walkthrough) walkthrough.close()
      else closeGuideLoading()
    }
  },
  visibleView() {
    return {presenting,projection:state.projection,matrix:get('.comparison').open,choice:detailView.reading(),
      guide:guideHost.hidden?null:(walkthrough?.question()??requestedQuestion)}
  },
  revealView({presenting:stage,projection,matrix,guide,choice:reading,closeChoice=false,manual=false}) {
    if(guide===null && !guideHost.hidden) {if(walkthrough)walkthrough.close();else closeGuideLoading()}
    if(presenting!==stage)perform(stage?'present':'exit')
    if(state.projection!==projection) {state.projection=projection;state.flat=projection==='square';draw()}
    if(reading) {
      const selected=selection()
      if(!selected || !Object.hasOwn(current().choices,selected) ||
        (reading.activity && !examplesFor(current(),selected)?.some(row=>row[2]===reading.activity)))return false
      // The accepted snapshot already owns the outcome. Restoring a view must not commit another selection.
      const priorReading=detailView.reading()
      if(!priorReading)choose(selected,undefined,false)
      const same=priorReading && ['activity','level','facet','labels','technical','faces','terms'].every(key=>priorReading[key]===reading[key])
      if(manual || !same)detailView.showReading(reading,manual)
    } else if(closeChoice && detailView.active()) {
      detailView.close();hideReading();draw()
      if(manual)focusChoice()
    }
    const table=get('.comparison')
    if(table.open!==matrix)table.open=matrix
    if(matrix){table.querySelector('summary').focus({preventScroll:true});table.scrollIntoView({block:'nearest'})}
    if(guide!==null && manual)walkthrough?.pause()
    if(guide!==null && (guideHost.hidden || (walkthrough?.question()??requestedQuestion)!==guide))openGuide(guide)
    return true
  },
  hasWorkDraft() { return !walkthrough?.sample() && fieldKeys.some(key=>!Object.is(draft[key],state.work[key])) },
  openRack() { lastTool='work'; show('work') },
  setReviewTotals(value) {allReviews=value;updateEstimate();refreshReadings()}
}
