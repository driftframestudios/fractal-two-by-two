// Keep the cue on the live control as the layout changes. A scenario can name an outcome, never a selector.
const destinations = {
  openAreas: '.area-list [data-destination=use]',
  data: '.rig [data-square=combine]',
  grounding: '.rig [data-square=cite]',
  delivery: '.rig [data-square=reviewChange]',
  review: '.point-grid [data-point=release]',
  pin: '.point-grid [data-point=release]',
  implementation: '.point-grid [data-point=implementation]',
  harness: '.point-grid [data-point=implementation]',
  basis: '.rig [data-square=review]',
  rack: '#human-work .inputs > div:has(#review-pace)',
  slower: '#human-work .inputs > div:has(#review-pace)',
  estimate: '#human-work .result'
}

const topRow = id => ['models','slice','restoreSlice'].includes(id)

function locate(root,step) {
  const find = selector => root.querySelector(selector)
  if (step.turn?.outcome) {
    return [...root.querySelectorAll('.rig [data-square]')].filter(el=>el.dataset.square===step.turn.outcome)
  }
  if (topRow(step.id)) {
    return [find('.rig [data-square][data-slot="0"]'),find('.rig [data-square][data-slot="1"]')]
  }
  if (step.id==='openAreas') {
    const arrows = find('.directory-step')
    if (arrows?.offsetWidth) return [arrows]
  }
  if (!Object.hasOwn(destinations,step.id)) return []
  const target = find(destinations[step.id])
  if (target?.closest('#human-work')) {
    const controls = [target]
    if (step.id==='rack') controls.push(find('#human-work [data-do=preset]'))
    // On a short screen the monthly estimate is also visible above the rack.
    const field = step.id==='estimate' ? target : find('#review-pace')
    if (field?.getBoundingClientRect().bottom > root.ownerDocument.defaultView.innerHeight) {
      controls.push(find('.rig [data-square=review]'))
    }
    return controls
  }
  return [target]
}

export function mountCamera(root) {
  const doc = root.ownerDocument
  const view = doc.defaultView
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)')
  const frames = []
  let camera, move
  function clear() {
    move?.cancel()
    move=undefined
    camera?.removeAttribute('data-guide-shot')
    camera=undefined
    for (const {target,frame} of frames) {
      frame.remove()
      target.removeAttribute('data-guide-cue')
    }
    frames.length=0
  }
  function reframe(step) {
    // A layout change can move the cue from the area arrows to the list, or expose the work preview.
    if (!['openAreas','rack','slower','estimate'].includes(step.id)) return
    const targets=locate(root,step).filter(el=>el?.offsetWidth)
    if (targets.length!==frames.length || targets.some((el,i)=>el!==frames[i].target)) show(step)
  }
  function show(step,{animate=false}={}) {
    clear()
    const targets = locate(root,step).filter(el=>el?.offsetWidth)
    if (!targets.length) return
    const moving = animate && !reduced.matches && !doc.hidden
    const row = topRow(step.id)
    const tip = step.id==='slice' || step.id==='restoreSlice'
    const rig = step.id==='openAreas' ? root.querySelector('.rig') : targets[0].closest('.solid')
    // The turn owns each piece's transform. Move the viewing angle and frame independently.
    if (moving && rig && !root.classList.contains('flat') && view.CSS?.registerProperty &&
        root.clientWidth > 19 * parseFloat(view.getComputedStyle(doc.documentElement).fontSize)) {
      const delay = tip ? 0 : Math.min(600,Math.max(0,...rig.getAnimations({subtree:true})
        .map(a=>a.effect?.getComputedTiming().endTime || 0)))
      camera=rig
      rig.dataset.guideShot=tip ? 'tip' : row ? 'row' : targets[0].dataset.slot ?? 'area'
      move=rig.animate([
        {'--guide-travel':0,easing:'cubic-bezier(.23,.74,.3,1)'},
        {'--guide-travel':1,offset:.42,easing:'cubic-bezier(.36,0,.17,1)'},
        {'--guide-travel':0}
      ],{duration:tip ? 760 : 920,delay})
    }
    for (const [index,target] of targets.entries()) {
      const frame=doc.createElement('i')
      frame.className=moving ? 'guide-frame arrive' : 'guide-frame'
      frame.setAttribute('aria-hidden','true')
      target.dataset.guideCue=row ? (index===0 ? 'left' : 'right') : step.id==='slower' && index===0 ? 'pace' : 'target'
      target.append(frame)
      frames.push({target,frame})
    }
  }
  return {show,clear,reframe}
}
