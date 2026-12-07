import {comparePeriods, examplesFor, methods, methodText, shelfWords as labels} from './methods.mjs'

export function mountFocus(root, words, onChoose, onOpen, onBack) {
  const scene = root.querySelector('.closeup')
  const find = selector => scene.querySelector(selector)
  let layer = 0, pinned, area, selected, view, entries
  let frames = []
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
      const description = [m.name,m.fit,m.alternative,m.proof].join(' ').toLowerCase()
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
      <button type="button" data-return>← ${labels.back}</button>
      <div class="focus-name"><small></small><h2></h2></div>
      <div class="point-mode" role="group" aria-label="${labels.pointLayer}">
        <button type="button" data-layer="0">${labels.activities}</button>
        <button type="button" data-layer="1">${labels.technologies}</button>
      </div>
    </div>
    <div class="inspection">
      <nav class="parked" aria-label="${labels.related}"></nav>
      <div class="space">
        <div class="point-cube">
          <div class="point-top"></div><div class="point-right"></div>
          <div class="point-grid" role="group" aria-label="${labels.pointHelp}"></div>
        </div>
        <div class="conditions"></div>
      </div>
      <svg class="leader" aria-hidden="true"><path fill="none"/><circle r="3"/></svg>
      <section class="point-card">
        <small></small><h3></h3><p></p>
        <div class="point-cost"></div>
        <div class="point-path"></div>
        <details><summary>${labels.detail}</summary><div></div></details>
      </section>
    </div>`
  const grid = find('.point-grid')
  const card = find('.point-card')
  const pointById = id => grid.querySelector('[data-point="' + id + '"]')
  const entry = id => entries.find(row => row[2] === id)
  const conditions = () => view.cells.find(c => c.id === selected).conditions
  let readingId
  function connect() {
    if (scene.hidden || !readingId) return
    const point = pointById(readingId).getBoundingClientRect()
    const panel = card.getBoundingClientRect(), rect = find('.inspection').getBoundingClientRect()
    // Follow the seam to keep the line clear of every label.
    const cube = grid.getBoundingClientRect()
    const x = point.right - rect.left - 4
    const y = (point.top + point.bottom)/2 - rect.top
    const end = panel.left - rect.left, tip = panel.top - rect.top + 20
    const edge = cube.right - rect.left + 12
    const bend = cube.top - rect.top + cube.height/2
    const via = point.right + 12 < cube.right ? ' L' + x + ' ' + bend + ' H' + edge : ' H' + edge
    find('.leader path').setAttribute('d','M' + x + ' ' + y + via + ' L' + end + ' ' + tip)
    find('.leader circle').setAttribute('cx',x)
    find('.leader circle').setAttribute('cy',y)
  }
  function explain(id) {
    const [activity,tech,method] = entry(id)
    const [,description] = area.choices[selected]
    for (const point of grid.children) {
      point.setAttribute('aria-pressed',String(point.dataset.point === pinned))
      point.classList.toggle('tracking', point.dataset.point === id)
    }
    find('.space .conditions').textContent = conditions()
    card.querySelector('small').textContent = layer ? activity : tech
    card.querySelector('h3').textContent = entry(id)[layer]
    const primary = id === entries[0][2] && !layer
    card.querySelector('p').textContent = primary ? description : methods[method].fit
    if (readingId !== id) {
      const detail = card.querySelector('details div')
      detail.innerHTML = methodText(method)
      if (!primary) detail.querySelector('p').remove()
    }
    card.querySelector('.point-cost').hidden = selected !== 'review'
    readingId = id
    requestAnimationFrame(connect)
  }
  function drawPoints() {
    readingId = undefined
    for (const b of scene.querySelectorAll('[data-layer]')) b.setAttribute('aria-pressed',String(Number(b.dataset.layer) === layer))
    const colors = ['gold','coral','tiffany','cobalt']
    grid.innerHTML = entries.map((row,i) =>
      '<button type="button" data-point="' + row[2] + '" class="pin ' + colors[i] +
      '" aria-description="' + conditions() + '"><span>' + row[layer] + '</span></button>').join('')
    explain(pinned)
  }
  function cancelMotion() {
    for (const animation of frames) animation.cancel()
    frames = []
    scene.classList.remove('opening')
  }
  function reveal(origin, prior) {
    if (reduce() || !origin?.width) return
    const object = find('.point-cube')
    const dest = object.getBoundingClientRect()
    const dx = origin.x + origin.width/2 - dest.x - dest.width/2
    const dy = origin.y + origin.height/2 - dest.y - dest.height/2
    const arrival = [
      {translate:dx + 'px ' + dy + 'px',scale:String(Math.max(.18,origin.width/dest.width)),rotate:'-8deg'},
      {translate:'0px 0px',scale:'1.045',rotate:'1deg',offset:.74},
      {translate:'0px 0px',scale:'1',rotate:'0deg'}
    ]
    const timing = {duration:490,easing:'cubic-bezier(.19,.7,.32,1)'}
    scene.classList.add('opening')
    const batch = [object.animate(arrival,timing)]
    for (const sibling of find('.parked').querySelectorAll('button')) {
      const start = prior?.[sibling.dataset.sibling]
      if (!start) continue
      const box = sibling.getBoundingClientRect()
      batch.push(sibling.animate([
        {transform:`translate(${start.x-box.x}px,${start.y-box.y}px) scale(1.2)`,opacity:.35},
        {transform:'translate(0,0) scale(1)',opacity:1}
      ],timing))
    }
    frames = batch
    Promise.allSettled(batch.map(animation=>animation.finished)).then(()=>{
      if (frames !== batch) return
      scene.classList.remove('opening')
      connect()
    })
  }
  function open(spec, matrix, id, colors, origin, prior) {
    cancelMotion()
    area = spec
    view = matrix
    selected = id
    entries = examplesFor(area,id)
    pinned = entries[0][2]
    read(pinned)
    const next = area.choices[id][2]
    card.querySelector('.point-path').innerHTML = next
      ? '<button type="button" data-inside>' + words.open(onOpen.label(next)) + '</button>' : '' 
    scene.hidden = false
    root.classList.add('in-focus')
    scene.style.setProperty('--selection','var(--' + colors[id] + ')')
    find('.focus-name small').textContent = area.label
    find('.focus-name h2').textContent = area.choices[id][0]
    find('.parked').innerHTML = '<small>' + labels.related + '</small>' + view.cells.filter(c=>c.id !== id).map(c =>
      '<button type="button" data-sibling="' + c.id + '" class="' + colors[c.id] + '"><i aria-hidden="true"></i>' +
        '<span>' + c.title + '</span></button>').join('')
    card.querySelector('details').open = false
    drawPoints()
    reveal(origin, prior)
    find('[data-return]').focus({preventScroll:true})
    if (scene.getBoundingClientRect().top < 0) scene.scrollIntoView({block:'start'})
    root.querySelector('[role=status]').textContent = area.choices[id][0] + '. ' + conditions()
  }
  scene.addEventListener('click',e=>{
    const btn = e.target.closest('button')
    if (!btn) return
    if (btn.hasAttribute('data-return')) onBack()
    else if (btn.hasAttribute('data-inside')) onOpen.enter()
    else if (btn.dataset.sibling) onChoose(btn.dataset.sibling,btn)
    else if (btn.dataset.layer) {
      layer = Number(btn.dataset.layer)
      drawPoints()
    } else if (btn.dataset.point) {
      pinned = btn.dataset.point
      explain(pinned)
      read(pinned)
      root.querySelector('[role=status]').textContent = entry(pinned)[layer] + '. ' + conditions()
    }
  })
  for (const event of ['pointermove','focusin']) grid.addEventListener(event,e=>{
    const btn = e.target.closest('button')
    if (btn && btn.dataset.point !== readingId && (event === 'focusin' || (e.pointerType === 'mouse' && !scene.classList.contains('opening')))) explain(btn.dataset.point)
  })
  scene.addEventListener('pointerleave',e=>{
    if (e.pointerType === 'mouse' && readingId !== pinned) explain(pinned)
  })
  new ResizeObserver(connect).observe(find('.inspection'))
  return {
    open, read, active:()=>!scene.hidden,
    escape() {
      if (readingId !== pinned) explain(pinned)
      else onBack()
    },
    setCost(value) {card.querySelector('.point-cost').textContent = value},
    close() {cancelMotion(); scene.hidden = true; root.classList.remove('in-focus')},
    update(viewModel) {
      if (scene.hidden) return
      view = viewModel
      drawPoints()
    }
  }
}
