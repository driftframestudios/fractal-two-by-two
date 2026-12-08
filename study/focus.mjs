import {readingLine} from './reading-line.mjs'
import {lessonFor, technology} from './technology.mjs'
import {mountSolid, turnReadings, sliceControls, faceForward, encodeFaces, decodeFaces} from './solid.mjs'
import {activityReadings,readingNames} from './face-readings.mjs'
import {symbolIcon} from './face-symbols.mjs'
import {exampleRows,implementationRows,readingControls,explainExample,compareExamples,facetNames,facetFor} from './scenario-card.mjs'
import {comparePeriods, examplesFor, methods, methodText, shelfWords as labels} from './methods.mjs'

export function mountFocus(root, words, onChoose, onOpen, onBack) {
  const showing = () => root.classList.contains('presenting')
  const clearReading = () => root.classList.remove('show-reading')
  const scene = root.querySelector('.closeup')
  const find = selector => scene.querySelector(selector)
  function focusHere(button) {
    button.focus({preventScroll:true})
    if (!root.classList.contains('following')) button.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function frameChoice() {
    if (showing() || root.classList.contains('following')) return
    const nav = root.querySelector('.navigator')
    const top = nav.offsetWidth && window.innerHeight > window.innerWidth ? nav : scene
    const cutOff = nav.offsetWidth && top===scene && find('.zoom-box').getBoundingClientRect().bottom>window.innerHeight
    if (cutOff || top.getBoundingClientRect().top < 0) top.scrollIntoView({block:'start'})
  }
  function focusBack() {
    focusHere(showing() ? root.querySelector('[data-do=up-level]') : find('[data-return]'))
    frameChoice()
  }
  let layer = 0, pinned, area, selected, view, entries
  let level = null, held = false, readingId, rotations = {}, saved, colors, motionSequence = []
  let general=false
  const authored=()=>onOpen.plan()
  const plan=()=>general ? undefined : authored()
  const example=id=>plan()?.activities[id]
  const rows=()=>exampleRows(examplesFor(area,selected),plan())
  const ids=()=>examplesFor(area,selected).map(r=>r[2])
  const terminal=row=>example(row[2]) ? implementationRows(row,example(row[2])) : lessonFor(row)
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const shelf = root.querySelector('.method-shelf')
  const title = root.querySelector('.method-current')
  const reading = root.querySelector('.method-reading')
  const bank = shelf.querySelector('.method-bank')
  bank.innerHTML = Object.entries(methods).map(([id,m]) =>
    '<button type="button" data-method="' + id + '">' + m.name + '</button>').join('')
  const search = shelf.querySelector('.method-filter')
  function filterMethods() {
    const query = search.value.toLowerCase().trim()
    let hasResult = false
    for (const btn of bank.children) {
      const m = methods[btn.dataset.method]
      const description = [m.name,m.fit,m.alternative,m.proof,...Object.values(technology[btn.dataset.method])].join(' ').toLowerCase()
      btn.hidden = !description.includes(query)
      hasResult ||= !btn.hidden
    }
    shelf.querySelector('.empty-methods').hidden = hasResult
    bank.scrollLeft = 0
  }
  search.addEventListener('input',filterMethods)
  function read(id, fromSearch = false) {
    if (!fromSearch && search.value) { search.value = ''; filterMethods() }
    for (const btn of bank.children) btn.setAttribute('aria-pressed',String(btn.dataset.method === id))
    reading.innerHTML = methodText(id)
    title.textContent = methods[id].name
  }
  read('rules')
  root.addEventListener('click',event => {
    const btn = event.target.closest('[data-lens]')
    if (!btn) return
    const example = btn.closest('.data-example')
    for (const button of example.querySelectorAll('button')) button.setAttribute('aria-pressed',String(button === btn))
    example.querySelector('[aria-live]').innerHTML = comparePeriods(btn.dataset.lens)
  })
  bank.addEventListener('click', event => {
    const id = event.target.closest('button')?.dataset.method
    if (id) {
      read(id,true)
      if (bank.getBoundingClientRect().height > 300) reading.scrollIntoView({block:'nearest'})
    }
  })
  scene.innerHTML = `
    <div class="close-top">
      <div class="return-tools">
        <button type="button" data-return>← ${labels.back}</button>
        <button type="button" data-root hidden>${labels.seeAll}</button>
      </div>
      <div class="focus-name"><small></small><h2></h2><p class="parent-question"></p></div>
      <div class="point-mode" role="group" aria-label="${labels.pointLayer}">
        <button type="button" data-layer="0">${labels.activities}</button>
        <button type="button" data-layer="1">${labels.technologies}</button>
      </div>
    </div>
    <div class="inspection">
      <div class="space">
        <div class="zoom-box">
          <div class="point-grid" role="group" aria-label="${labels.pointHelp}"></div>
        </div>
        <div class="conditions"></div>
        ${sliceControls()}
      </div>
      <nav class="parked" aria-label="${labels.related}"></nav>
      <svg class="leader" aria-hidden="true"><path fill="none"/><circle r="3"/></svg>
      <section class="point-card">
        <div class="pin-state"><small></small><button type="button" data-resume-preview hidden>${labels.resume}</button></div>
        <h3></h3><p></p>
        <div class="implementation"></div>
        ${readingControls()}
        <div class="point-cost"></div>
        <div class="point-path">
          <button type="button" data-dive class="primary">${labels.openExample}</button>
          <button type="button" data-inside></button>
        </div>
        <details><summary>${labels.detail}</summary><div></div></details>
        <div class="case-options" hidden>
          <button type="button" data-terms></button>
          <div class="case-peers"></div>
        </div>
      </section>
    </div>`
  const grid = find('.point-grid')
  const card = find('.point-card')
  const connectActivity = readingLine(find('.leader'))
  const pointById = id => grid.querySelector('[data-point="' + id + '"]')
  const rowFor = id => entries.find(row => row[2] === id)
  const conditions = () => view.cells.find(c => c.id === selected).conditions
  const stated = id => rotations[id]?.[0] ?? layer
  function visibleReading(id) {
    const row=rowFor(id)
    if(level)return {title:row[layer],context:row[3],label:plan() ? readingNames[facetNames.indexOf(id)+2] : labels.facets[id]}
    return activityReadings(row,example(id))[stated(id)]
  }
  const textFor = id => visibleReading(id).title
  function rotate(move) {
    rotations=turnReadings(entries.map(e=>e[2]),rotations,move,layer)
    instance.announce(move,drawPoints(move))
    if(authored())root.dispatchEvent(new Event('decision-label-change'))
  }
  const activeMethod = () => level || readingId
  const instance = mountSolid(grid,find('.slice-tools'),{
    onTwist:rotate,
    onReset() { turnLayer(0) },
    onEdge:key=>turnLayer(Number(key)),
    onOrbit:move=>level ? (plan() ? drawPoints() : turnLayer(layer ? 0 : 1,move)) : rotate(move),
    onSettle:()=>requestAnimationFrame(connect)
  })
  function connect() {
    if (scene.hidden || !readingId || instance.moving()) return
    const point = pointById(readingId)
    if (!point) return
    const tip = point.querySelector('.wire-origin').getBoundingClientRect()
    const panel = card.getBoundingClientRect(), rect = find('.inspection').getBoundingClientRect()
    const x = tip.x - rect.left, y = tip.y - rect.top
    const end = panel.left - rect.left, top = panel.top - rect.top + 25
    const neighbor = pointById(entries[Number(point.dataset.slot) | 1][2])
    const edge = grid.getBoundingClientRect().right - rect.left + 20
    const seam = neighbor.getBoundingClientRect()
    const bend = (Number(point.dataset.slot)<2 ? seam.bottom - 4 : seam.top + 5) - rect.top
    const via = neighbor === point ? '' : ' V' + bend
    connectActivity([selected,level,readingId,stated(readingId)].join('/'),x,y,
      'M' + x + ' ' + y + via + ' H' + edge + ' L' + end + ' ' + top)
  }
  function explain(id,refresh=false) {
    if (!rowFor(id)) return
    const [activity,term] = rowFor(id)
    const {title,context,label}=visibleReading(id)
    const method = level || id
    const local=example(method)
    const tool = technology[method]
    for (const point of grid.querySelectorAll('[data-point]')) {
      const match = point.dataset.point === id
      point.setAttribute('aria-pressed',String(held && match))
      point.classList.toggle('tracking',match && (held || !showing()))
    }
    find('.conditions').textContent = conditions()
    const mode = stated(id)
    const caption = level ? label : label ? label+' · '+activity : (mode ? activity : term)
    card.querySelector('small').textContent = (held ? labels.selected : labels.preview) + ' · ' + caption
    find('[data-resume-preview]').hidden = !held
    card.querySelector('h3').textContent = title
    card.querySelector('p').textContent = context
    find('.implementation').textContent = labels.useTool + ' · ' + (local?.values[2] ?? tool.name)
    find('.implementation').hidden = (level ? id==='tool' : mode===2)
    find('.case-views').hidden=Boolean(level || !local)
    for(const btn of card.querySelectorAll('[data-reading]')) {
      btn.setAttribute('aria-pressed',String(Number(btn.dataset.reading)===mode))
    }
    find('.case-options').hidden=!authored()
    find('[data-terms]').textContent=general?'Use scenario terms':'Use general terms'
    compareExamples(find('.case-peers'),plan(),method,level ? facetNames.indexOf(id)+2 : mode)
    find('[data-dive]').hidden = Boolean(level)
    find('[data-dive]').setAttribute('aria-description',activity)
    const next = area.choices[selected][2]
    find('[data-inside]').hidden = !next || Boolean(level)
    if (next) find('[data-inside]').textContent = words.open(onOpen.label(next))
    if (readingId !== id || refresh) {
      const detail = card.querySelector('details div')
      if(local)explainExample(detail,local)
      else {
        detail.innerHTML = methodText(method)
        if (level === method && id === 'implementation') detail.querySelector('h4 + p')?.remove()
      }
    }
    find('.point-cost').hidden = selected !== 'review'
    readingId = id
    requestAnimationFrame(connect)
  }
  function drawPoints(move) {
    const tones = ['gold','coral','tiffany','cobalt']
    const items = entries.map((row,i)=>{
      const id=row[2], {title,label,context}=visibleReading(id)
      return {kind:'pin',id,tone:tones[i],title,kicker:label,reading:stated(id),facet:level?id:undefined,selected:held && id===pinned,description:context}
    })
    for (const btn of scene.querySelectorAll('[data-layer]')) {
      btn.setAttribute('aria-pressed',String(items.every(e=>stated(e.id)===Number(btn.dataset.layer))))
    }
    const edges = level ? {} : {right:{label:plan()?readingNames[1]:labels.technologies,key:'1'},top:{label:labels.activities,key:'0'}}
    instance.paint(items,edges,move,layer===1 || Object.keys(rotations).length>0)
    explain(held ? pinned : (rowFor(readingId) ? readingId : pinned),true)
    return items
  }
  function turnLayer(next,move) {
    clearReading()
    switchLayer(next,move)
    // Only a committed turn changes the reading. Preview and history restoration stay local.
    root.dispatchEvent(new Event('decision-label-change'))
  }
  function switchLayer(next,move) {
    if(level && plan())return
    rotations = {}
    layer = next
    if (level) showChoices()
    drawPoints(move || {axis:'y',sign:next ? -1 : 1})
    root.querySelector('[role=status]').textContent = textFor(readingId) + '. ' + visibleReading(readingId).context
  }
  function cancelMotion() {
    for (const m of motionSequence) m.cancel()
    motionSequence = []
    instance.cancel()
    scene.classList.remove('opening')
  }
  function reveal(origin,prior,reverse=false) {
    if (reduce() || !origin?.width) return
    instance.burst(origin,reverse)
    const group = []
    for (const sibling of find('.parked').querySelectorAll('button')) {
      const start = prior?.[sibling.dataset.sibling]
      if (!start) continue
      const box = sibling.getBoundingClientRect()
      group.push(sibling.animate([
        {transform:'translate(' + (start.x-box.x) + 'px,' + (start.y-box.y) + 'px) scale(1.35)',opacity:.34},
        {transform:'translate(0,0) scale(1)',opacity:1}
      ],{duration:465,easing:'cubic-bezier(.2,.8,.23,1.08)'}))
    }
    motionSequence = group
  }
  function showChoices() {
    const heading = area.choices[selected][0]
    const related = level ? labels.relatedActivities : labels.related
    grid.classList.toggle('method-panel',Boolean(level))
    grid.setAttribute('aria-label',level ? labels.panelHelp : labels.pointHelp)
    find('.slice-tools').hidden=Boolean(level)
    const peers = level ? rows().map((r,i)=>({
      id:r[2],title:r[layer],tone:['gold','coral','tiffany','cobalt'][i]
    })).filter(c=>c.id!==level)
      : view.cells.filter(c=>c.id!==selected).map(c=>({...c,tone:colors[c.id]}))
    find('.point-mode').hidden=Boolean(plan())
    scene.classList.toggle('with-case',Boolean(authored()))
    const scope=plan()?.name || (onOpen.unit() ? 'General example' : '')
    find('.focus-name small').textContent = [scope,level ? heading : area.label].filter(Boolean).join(' · ')
    find('.parent-question').textContent = level ? labels.panelHelp : area.prompt
    find('.focus-name h2').innerHTML = symbolIcon(level?'details':'activities')+(level ? rows().find(r=>r[2]===level)[0] : heading)
    const backLabel = level ? words.home(heading) : labels.back
    const backButton = find('[data-return]')
    backButton.textContent = '← ' + backLabel
    if (!level) backButton.innerHTML = '← <span class="full-back">' + backLabel + '</span><span class="short-back">' + words.return + '</span>'
    backButton.setAttribute('aria-label',backLabel)
    find('[data-root]').hidden = !level
    find('.parked').setAttribute('aria-label',related)
    find('.parked').innerHTML = '<small>' + related + '</small>' + peers.map(c =>
      '<button type="button" data-sibling="' + c.id + '" class="' + c.tone + '"><i aria-hidden="true"></i>' +
        '<span>' + c.title + '</span></button>').join('')
  }
  function open(spec,matrix,id,paints,origin,prior) {
    cancelMotion()
    clearReading()
    area=spec
    view=matrix
    selected=id
    colors=paints
    level=null
    layer=0
    held=false
    saved=null
    rotations={}
    readingId=undefined
    general=false
    entries=rows()
    pinned=entries[0][2]
    read(pinned)
    scene.hidden=false
    root.classList.add('in-focus')
    scene.style.setProperty('--selection','var(--' + colors[id] + ')')
    showChoices()
    card.querySelector('details').open=false
    instance.explode(false,false)
    drawPoints()
    reveal(origin,prior)
    focusBack()
    root.querySelector('[role=status]').textContent=area.choices[id][0] + '. ' + conditions()
  }
  function dive(id,source) {
    clearReading()
    const row = rows().find(r=>r[2]===id)
    if (!row) return
    const origin = source.getBoundingClientRect()
    if (!level) saved = {layer,rotations,split:instance.isOpen(),detail:card.querySelector('details').open}
    level=id
    entries=terminal(row)
    pinned=plan()?'tool':'implementation'
    held=true
    layer=0
    rotations={}
    readingId=undefined
    read(id)
    cancelMotion()
    showChoices()
    card.querySelector('details').open=false
    instance.explode(false,false)
    drawPoints()
    reveal(origin)
    focusBack()
    root.querySelector('[role=status]').textContent = row[0] + '. ' + textFor(pinned) + '. ' + visibleReading(pinned).context
  }
  function back() {
    if (!level) {onBack();return}
    const origin = grid.getBoundingClientRect()
    cancelMotion()
    entries=rows()
    pinned=level
    level=null
    held=true
    readingId=undefined
    layer=saved.layer
    rotations=saved.rotations
    showChoices()
    card.querySelector('details').open=saved.detail
    instance.explode(saved.split,false)
    drawPoints()
    reveal(origin,null,true)
    focusHere(pointById(pinned))
    frameChoice()
    root.querySelector('[role=status]').textContent=area.choices[selected][0] + '. ' + textFor(pinned)
  }
  function rebuild() {
    const current=rows()
    entries=level ? terminal(current.find(r=>r[2]===level)) : current
    if(level) {
      pinned=facetFor(pinned,Boolean(plan()))
      readingId=facetFor(readingId,Boolean(plan()))
      if(plan())layer=0
    }
  }
  function select(id,lock=true) {
    pinned=id
    held=lock
    explain(id)
    read(activeMethod())
    root.querySelector('[role=status]').textContent=textFor(pinned) + '. ' + visibleReading(pinned).context
  }
  scene.addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if (!btn) return
    if (btn.hasAttribute('data-return')) back()
    else if (btn.hasAttribute('data-root')) onBack()
    else if (btn.hasAttribute('data-resume-preview')) {
      select(level ? (plan()?'tool':'implementation') : entries[0][2],false)
      focusHere(pointById(pinned))
    }
    else if (btn.hasAttribute('data-dive')) dive(readingId,pointById(readingId))
    else if (btn.hasAttribute('data-inside')) onOpen.enter()
    else if (btn.dataset.sibling) {
      if (level) dive(btn.dataset.sibling,btn)
      else onChoose(btn.dataset.sibling,btn)
    }
    else if (btn.hasAttribute('data-terms')) {
      general=!general
      rebuild()
      showChoices()
      drawPoints()
    }
    else if (btn.hasAttribute('data-reading')) {
      const index=Number(btn.dataset.reading)
      pinned=readingId
      held=true
      layer=index===1 ? 1 : 0
      rotations=index<2 ? {} : faceForward(ids(),index)
      drawPoints({axis:index>3?'x':'y',sign:index===5?-1:1,byButton:true})
      select(pinned)
    }
    else if (btn.dataset.layer) switchLayer(Number(btn.dataset.layer))
    else if (btn.dataset.point) {
      const id = btn.dataset.point
      if (showing() && !root.classList.contains('show-reading')) {
        root.classList.add('show-reading')
        select(id)
      } else if (!level && held && pinned === id) dive(id,btn)
      else select(id)
    }
  })
  // A committed reading is stable across pointer travel, focus movement and redraws.
  for (const name of ['pointermove','focusin']) grid.addEventListener(name,e=>{
    if (showing() || root.classList.contains('following') || held || instance.moving()) return
    const btn=e.target.closest('button')
    if (btn && btn.dataset.point!==readingId && (name==='focusin' || e.pointerType==='mouse')) explain(btn.dataset.point)
  })
  scene.addEventListener('pointerleave',e=>{
    if (!showing() && !held && e.pointerType==='mouse' && readingId!==pinned) explain(pinned)
  })
  card.querySelector('details').addEventListener('toggle',e=>{
    if (e.target.open && !held) select(readingId)
  })
  new ResizeObserver(connect).observe(find('.inspection'))
  return {
    open,read,back,flip:()=>switchLayer(layer ? 0 : 1),active:()=>!scene.hidden,abort:instance.abort,
    // A pointer preview has no shareable ID. Explicitly opening the activity cube names its parent.
    reading() {
      if(scene.hidden)return null
      // General detail labels can change independently of the activity cube behind them.
      const parent=level ? saved : {layer,rotations}
      const faceCode=authored() && encodeFaces(ids(),parent.rotations,parent.layer,level && general && parent.layer!==layer)
      return {...(faceCode?{faces:faceCode}:{}),...(general?{terms:'general'}:{}),...(level ? {activity:level,level:'implementation',...(held?{facet:pinned}:{})} : held ? {activity:pinned}:{}),
        ...((level && plan()?saved.layer:layer)===1?{labels:'technology'}:{}),...(card.querySelector('details').open && (held||level)?{technical:'open'}:{})}
    },
    showReading(target,focus=false) {
      if(general!==Boolean(authored() && target.terms==='general')) {
        general=!general
        rebuild()
        showChoices()
        drawPoints()
      }
      const nextLevel=target.level ? target.activity:null
      if(level!==nextLevel) {
        if(nextLevel)dive(nextLevel,pointById(nextLevel)||grid)
        else back()
      }
      const targetLayer=target.labels==='technology'?1:0
      if(authored()){
        const turns=decodeFaces(ids(),target.faces,targetLayer)
        if(level) {
          saved.rotations=turns
          saved.layer=targetLayer
          if(!plan() && layer!==targetLayer)switchLayer(targetLayer)
        } else {
          layer=targetLayer
          rotations=turns
          drawPoints()
        }
      } else if(layer!==targetLayer)switchLayer(targetLayer)
      const id=level ? facetFor(target.facet||'implementation',Boolean(plan())) : target.activity||entries[0][2]
      const lock=Boolean(level?target.facet:target.activity)
      if(held!==lock || pinned!==id)select(id,lock)
      card.querySelector('details').open=target.technical==='open'
      if(showing())root.classList.toggle('show-reading',Boolean(target.activity))
      if(focus){if(lock)focusHere(pointById(id));else focusBack()}
    },
    method:()=>scene.hidden ? undefined : level || (held ? pinned : readingId),
    escape() {
      if (!held && readingId!==pinned) explain(pinned)
      else back()
    },
    setCost(value) {card.querySelector('.point-cost').textContent=value},
    close() {cancelMotion();scene.hidden=true;root.classList.remove('in-focus')},
    update(viewModel) {
      if (scene.hidden) return
      view=viewModel
      if(!authored())general=false
      rebuild()
      showChoices()
      drawPoints()
    },
    showExample(step) {
      if(step==='review') return
      if(step==='pin') {
        if(level) back()
        select('release')
      } else {
        const id=step==='harness' ? 'harness' : 'release'
        dive(id,pointById(id) || find('[data-sibling="'+id+'"]') || grid)
      }
    },
    capture() {return scene.hidden ? null : {level,pinned,held,general,layer,rotations,split:instance.isOpen(),
      detail:card.querySelector('details').open, parent:saved}},
    restore(state) {
      if (scene.hidden || !state) return
      general=Boolean(authored() && state.general)
      rebuild()
      showChoices()
      if (state.level && rowFor(state.level)) {
        if (state.parent) {
          layer=Number(state.parent.layer===1)
          rotations=state.parent.rotations ?? {}
          instance.explode(Boolean(state.parent.split),false)
          card.querySelector('details').open=Boolean(state.parent.detail)
        }
        dive(state.level,pointById(state.level))
      }
      card.querySelector('details').open=Boolean(state.detail)
      layer=Number(state.layer===1)
      rotations=state.rotations ?? {}
      if (rowFor(state.pinned)) select(state.pinned,Boolean(state.held))
      instance.explode(Boolean(state.split),false)
      drawPoints()
    }
  }
}
