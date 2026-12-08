import {faceSymbol} from './face-symbols.mjs'

// Camera coordinates use right, down and toward the viewer as their positive axes.
const directions = ['front','right','back','left','top','bottom']
const normals = [[0,0,1],[1,0,0],[0,0,-1],[-1,0,0],[0,-1,0],[0,1,0]]
const quarters = {top:['y',-1],bottom:['y',1],left:['x',-1],right:['x',1]}
const cubeWords = {
  slice:'Turn a slice', together:'Reassemble', apart:'Separate', reset:'Reset labels',
  top:'Top row', bottom:'Bottom row', left:'Left column', right:'Right column',
  close:'Close up the pieces', open:'Separate the pieces to see the inside',
  change:'Turn the slice to change the labels',
}
const signs = [-1,1]
const spaces = [1,-1].flatMap(z=>signs.flatMap(y=>signs.map(x=>[x,y,z])))
const positionOf = ([x,y,z]) => (z === 1 ? 0 : 4) + (y === 1 ? 2 : 0) + (x === 1 ? 1 : 0)
const includesPiece = (pos,axis,band) => !band || pos[axis === 'x' ? 0 : 1] === band
// Finish the camera move as the tapped slice reaches its short rebound.
const tapTurn = {duration:600, rebound:.82}
const withoutMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function quarterTurn([x,y,z], axis, sign) {
  return axis === 'x' ? [x,-sign*z,sign*y] : [sign*z,y,-sign*x]
}

export function sliceTurn(band, sign=1) {
  const [axis,side] = quarters[band]
  return {axis,side,sign,band}
}

// Keep all six sides of each activity in camera order. A column turn after a
// row turn depends on which side is above the activity as well as which faces us.
const opening = [0,3,2,1,4,5]
function spin(sides,move) {
  return normals.map(normal=>{
    const source=quarterTurn(normal,move.axis,-move.sign)
    return sides[normals.findIndex(n=>n.every((v,i)=>v===source[i]))]
  })
}
const technologyFirst = spin(opening,{axis:'y',sign:1})
// A shared slice preserves the top as well as the front, so the next turn
// exposes the same reading. The order of these 24 rigid orientations is stable.
const poses=[opening,technologyFirst]
for (const pose of poses) for (const axis of ['y','x']) {
  const next=spin(pose,{axis,sign:1})
  if(!poses.some(p=>p[0]===next[0] && p[4]===next[4]))poses.push(next)
}
export function faceForward(ids,reading) {
  return Object.fromEntries(ids.map(id=>[id,poses.find(p=>p[0]===reading)]))
}
export function encodeFaces(ids,turns,layer,explicit=false) {
  if(!explicit && !Object.keys(turns).length)return
  return ids.map(id=>{
    const pose=turns[id] ?? (layer===1 ? technologyFirst : opening)
    return String.fromCharCode(97+poses.findIndex(p=>p[0]===pose[0] && p[4]===pose[4]))
  }).join('')
}
export function decodeFaces(ids,code,layer) {
  const turns={}
  if(code && /^[a-x]{4}$/.test(code))ids.forEach((id,i)=>{
    const pose=poses[code.charCodeAt(i)-97]
    if(pose!==(layer===1 ? technologyFirst : opening))turns[id]=pose
  })
  return turns
}
export function turnReadings(ids,orientations,move,layer=0) {
  const base=layer===1 ? technologyFirst : opening
  const next={...orientations}
  ids.forEach((id,i)=>{
    if(!includesPiece(spaces[i],move.axis,move.side))return
    const turned=spin(orientations[id]??base,move)
    if(turned.every((side,j)=>side===base[j]))delete next[id]
    else next[id]=turned
  })
  return next
}

export function sliceControls() {
  return '<div class="slice-tools" role="group" aria-label="' + cubeWords.slice + '">' +
    '<span class="slice-label">' + cubeWords.slice + '</span><div class="slice-group">' +
    Object.keys(quarters).map(key => '<button type="button" data-slice="' + key + '" aria-description="' + cubeWords.change +
      '"><i aria-hidden="true"></i>' + cubeWords[key] + '</button>').join('') + '</div>' +
    '<div class="piece-tools"><button type="button" data-split aria-pressed="false">' + cubeWords.apart +
    '</button><button type="button" data-reset-faces hidden>' + cubeWords.reset + '</button></div></div>'
}

function rotateBy(pos,move) {
  if (move.axis === 'diagonal') return [pos[1],pos[0],-pos[2]]
  const once = quarterTurn(pos,move.axis,move.sign)
  return move.half ? quarterTurn(once,move.axis,move.sign) : once
}
const rotation = (axis,angle) => axis === 'diagonal' ? 'rotate3d(1,1,0,' + angle + 'deg)' :
  'rotate' + axis.toUpperCase() + '(' + angle + 'deg)'

function makePiece(pos,index) {
  const el = document.createElement('div')
  el.className = 'cubie'
  el.dataset.piece = String(index)
  el.innerHTML = '<div class="block">' + directions.map(dir => '<div class="plane ' + dir + '"></div>').join('') + '</div>'
  const body = el.firstElementChild
  return {el,body,sides:[...body.children],pos}
}

export function mountSolid(rig, controls, {onTwist, onReset, onSettle, onEdge, onOrbit}) {
  const root = rig.closest('#decision-stage')
  // The projected sides and the gaps between pieces can fall outside the unrotated rig.
  const picture = rig.closest('.world,.zoom-box') || rig
  const panel = () => rig.classList.contains('method-panel')
  const flat = () => root.classList.contains('flat') || root.clientWidth <= 19 * parseFloat(getComputedStyle(document.documentElement).fontSize)
  const pieces = spaces.map(makePiece)
  const splitButton = controls.querySelector('[data-split]')
  const reset = controls.querySelector('[data-reset-faces]')
  const live = root.querySelector('[role=status]')
  let open = false, batch = [], gesture, suppress, model = [], neighbors = {}
  rig.classList.add('solid')
  rig.append(...pieces.map(p=>p.el))
  const bodyTranslation = (pos,spread) => 'translate3d(' + pos.map(v=>'calc(var(--size) * ' + (v*(spread ? .344 : .25)) + ')').join(',') + ')'
  const active = p=>p.pos[2] === 1
  function locate(p) {
    p.el.dataset.location = p.pos.join(',')
    p.el.classList.toggle('fore',active(p))
    const [x,y,z] = p.pos
    // With the camera above and to the right, the upper right front piece is nearest.
    p.el.style.zIndex = 4 + 2*z + x + (1-y)/2
    p.body.style.setProperty('--offset',bodyTranslation(p.pos,open))
  }
  function cancel() {
    for (const animation of batch) animation.cancel()
    batch = []
    rig.classList.remove('rolling','steering')
    if (rig.dataset.buttonTurn) {
      delete rig.dataset.buttonTurn
      controls.querySelector('[data-turning]')?.removeAttribute('data-turning')
      for (const el of rig.querySelectorAll('[data-turning]')) el.removeAttribute('data-turning')
    }
    for (const p of pieces) p.el.style.removeProperty('transform')
    for (const ghost of rig.querySelectorAll('.departing')) ghost.remove()
  }
  function play(motions) {
    if (!motions.length) {onSettle();return}
    const current = batch = motions
    rig.classList.add('rolling')
    Promise.allSettled(motions.map(m=>m.finished)).then(()=>{
      if (current !== batch) return
      cancel()
      onSettle()
    })
  }
  function explode(value,animate=true) {
    cancel()
    const from = open
    open = !!value
    rig.classList.toggle('separated',open)
    splitButton.textContent = open ? cubeWords.together : cubeWords.apart
    splitButton.setAttribute('aria-pressed',String(open))
    splitButton.setAttribute('aria-description',open ? cubeWords.close : cubeWords.open)
    const motions = []
    for (const p of pieces) {
      locate(p)
      if (!animate || withoutMotion() || flat() || from === open) continue
      motions.push(p.body.animate([
        {transform:bodyTranslation(p.pos,from)},
        {transform:bodyTranslation(p.pos,open)}
      ],{duration:435,easing:'cubic-bezier(.22,.84,.29,1.15)'}))
    }
    if (motions.length) {
      const camera = 'rotateX(var(--tilt)) rotateY(var(--yaw)) '
      motions.push(rig.animate([from,open].map(spread=>{
        const k=spread ? .82 : 1
        return {transform:camera + 'scale3d(' + [k,k,k].join(',') + ')'}
      }),{duration:435,easing:'cubic-bezier(.22,.84,.29,1.15)'}))
    }
    play(motions)
  }
  function surface(p,i) {
    const [x,y,z] = p.pos
    const plane = p.sides[i]
    const exterior = normals[i].some((v,j)=>v === p.pos[j])
    const dir = directions[i]
    plane.className = 'plane ' + dir + (exterior ? ' exterior' : ' inside')
    plane.removeAttribute('data-edge')
    plane.setAttribute('aria-hidden','true')
    plane.replaceChildren()
    if (!exterior) return
    const u = [x,-z,-x,z,x,x][i], v = [y,y,y,y,z,-z][i]
    const index = (u === 1 ? 1 : 0) + (v === 1 ? 2 : 0)
    if (i === 0) {
      const item = model[index]
      plane.classList.add('active')
      plane.removeAttribute('aria-hidden')
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'sticker ' + item.kind + ' ' + item.tone
      btn.dataset[item.kind === 'tile' ? 'square' : 'point'] = item.id
      btn.dataset.slot = String(index)
      btn.setAttribute('aria-pressed',String(Boolean(item.selected)))
      btn.setAttribute('aria-description',item.description)
      btn.innerHTML = faceSymbol(item) +
        '<span class="face-title"><strong>' + item.title + '</strong></span><span class="amount"></span><i aria-hidden="true" class="wire-origin"></i>'
      if (item.title.length > 15) btn.classList.add('long')
      if (item.title.length > 21) btn.classList.add('longer')
      const longest = Math.max(...item.title.split(/[\s-]/u).map(word=>word.length))
      if (longest >= 10) {
        btn.classList.add('wide-word')
        btn.querySelector('.face-title').style.setProperty('--word-width',String(longest * .55))
      }
      plane.append(btn)
    } else {
      const side = neighbors[dir]
      const tone = side?.paints?.[index] || model[(index+i)%4].tone
      plane.classList.add(tone)
      if (side?.key) plane.dataset.edge = side.key
      if (side?.label && ((dir==='right' && y===-1 && z===1) || (dir==='top' && x===1 && z===1))) {
        const tag = document.createElement('span')
        tag.className = 'edge-word'
        tag.textContent = side.label
        plane.append(tag)
      }
    }
  }
  // The incoming material is already on the destination face. The outgoing
  // label rides its original piece until the new face settles in front.
  function roll(p,move,old,buttonTurn,animations) {
    const deg = (move.half ? 180 : 90) * move.sign
    const axis = move.axis
    const sideIndex = move.half || axis === 'diagonal' ? 2 :
      axis === 'y' ? (move.sign > 0 ? 1 : 3) : (move.sign > 0 ? 4 : 5)
    const pose = angle => buttonTurn ? {'--turn-angle':angle+'deg'} : {transform:rotation(axis,angle)}
    const timing = buttonTurn ? {duration:tapTurn.duration} :
      {duration:move.half ? 590 : 490, easing:'cubic-bezier(.18,.73,.23,1)'}
    if (buttonTurn && move.band) p.el.dataset.turning = move.band
    if (old) {
      const ghost = document.createElement('div')
      ghost.setAttribute('aria-hidden','true')
      if (buttonTurn) {
        // Carry the old artwork, label and estimate without a second interactive target.
        ghost.className = 'departing ' + old.className
        ghost.classList.remove('tile','tracking')
        ghost.append(...old.children)
      } else {
        ghost.className = 'departing ' + old.tone
        ghost.textContent = old.title
      }
      if (axis === 'diagonal') ghost.style.transform='rotate(90deg)'
      p.sides[sideIndex].append(ghost)
      animations.push(ghost.animate([{opacity:1},{opacity:1,offset:buttonTurn ? .55 : .48},{opacity:0}],timing))
    }
    // Let a tapped turn travel before its short rebound. A swipe already
    // shows the movement under the finger and keeps its quick release.
    animations.push(p.el.animate([
      {...pose((move.offset || 0)-deg),easing:buttonTurn ? 'cubic-bezier(.3,.06,.58,.96)' : 'linear'},
      {...pose(move.sign*3.3),offset:buttonTurn ? tapTurn.rebound : .76,easing:buttonTurn ? 'ease-in-out' : 'linear'},
      pose(0)
    ],timing))
  }
  function paint(items, edges={}, motion=null, custom=false) {
    const focused = document.activeElement
    const key = rig.contains(focused) ? focused.dataset.square || focused.dataset.point : null
    const previous = model
    cancel()
    neighbors = edges
    model = items
    reset.hidden = !custom
    const animations = []
    const physical = motion && !flat() && !panel() && previous.length
    const buttonTurn = physical && motion.byButton && CSS.registerProperty &&
      matchMedia('(max-width: 560px), (max-width: 905px) and (pointer: coarse)').matches
    const carried = new Map()
    for (const p of pieces) {
      if (physical && includesPiece(p.pos,motion.axis,motion.side)) {
        const spin = motion.opposed && p.pos[motion.axis === 'x' ? 0 : 1] === -1 ? {...motion,sign:-motion.sign} : motion
        const old = !active(p) ? null : buttonTurn ? p.sides[0].firstElementChild : previous[positionOf(p.pos)]
        carried.set(p,{old,spin})
        p.pos = rotateBy(p.pos,spin)
      }
      locate(p)
      p.sides.forEach((_,i)=>surface(p,i))
    }
    pieces.sort((a,b)=>positionOf(a.pos)-positionOf(b.pos))
    for (const [i,p] of pieces.entries()) {
      if (rig.children[i] !== p.el) rig.insertBefore(p.el,rig.children[i])
    }
    if (physical && !withoutMotion()) {
      if (buttonTurn) {
        if (motion.band) controls.querySelector('[data-slice='+motion.band+']').dataset.turning = motion.band
        // Pull the camera back as the diagonal passes the question and axis labels.
        const scale = motion.axis === 'x' ? .81 : .9
        rig.dataset.buttonTurn = motion.axis
        animations.push(rig.animate([
          {'--turn-zoom':1,easing:'ease-in-out'},
          {'--turn-zoom':scale,offset:.31},
          {'--turn-zoom':scale,offset:.52,easing:'ease-in-out'},
          {'--turn-zoom':1}
        ],{duration:tapTurn.duration * tapTurn.rebound}))
      }
      for (const [piece,{old,spin}] of carried) roll(piece,spin,old,buttonTurn,animations)
    } else if (motion && !withoutMotion()) {
      for (const p of pieces.filter(active)) if (includesPiece(p.pos,motion.axis,motion.side)) {
        const axis = motion.axis==='x' ? 'x' : 'y'
        animations.push(p.el.animate([{transform:rotation(axis,-74 * motion.sign)},{transform:'none'}],{duration:310,easing:'ease-out'}))
      }
    }
    play(animations)
    if (key) [...rig.querySelectorAll('button')].find(b=>b.dataset.square===key || b.dataset.point===key)?.focus({preventScroll:true})
  }
  function burst(origin,reverse=false) {
    if (withoutMotion()) return
    cancel()
    if (flat()) {
      play(pieces.filter(active).map(({el,pos:[x,y]})=>el.animate([
        {transform:'perspective(800px) rotate'+(x===y?'X':'Y')+'('+((reverse?-1:1)*x*64)+'deg) scale(.9)'},
        {transform:'none'}
      ],{duration:310,easing:'cubic-bezier(.2,.7,.25,1)'})))
      return
    }
    const box = rig.getBoundingClientRect()
    const shiftX = origin?.width ? origin.x + origin.width/2 - box.x - box.width/2 : 0
    const shiftY = origin?.width ? origin.y + origin.height/2 - box.y - box.height/2 : 0
    const group = []
    for (const {el,pos} of pieces) {
      const [x,y,z] = pos
      const distance = reverse ? 5 : 13
      group.push(el.animate([
        {transform:'translate3d(' + shiftX + 'px,' + shiftY + 'px,0) scale(' + (reverse ? 1.16 : .36) + ') rotateY(' + 52*x*z + 'deg) rotateX(' + -36*y + 'deg)'},
        {transform:'translate3d(' + x*distance + '%,' + y*distance + '%,0) scale(.94) rotateY(' + -9*x + 'deg) rotateX(' + 7*y + 'deg)',offset:.48},
        {transform:'scale(1.018)',offset:.79},{transform:'none'}
      ],{duration:reverse ? 390 : 565,easing:'cubic-bezier(.22,.72,.29,1)'}))
    }
    play(group)
  }
  function preview(axis,side,angle) {
    // A preference or layout can change while a pointer is still down.
    if (!angle || flat() || withoutMotion()) {
      rig.classList.remove('steering')
      for (const p of pieces) p.el.style.removeProperty('transform')
      return
    }
    for (const p of pieces) {
      p.el.style.transform = includesPiece(p.pos,axis,side) ? rotation(axis,angle) : ''
    }
    rig.classList.toggle('steering',Boolean(angle))
  }
  function sliceOrigin(e) {
    if (!e.target.closest('.map,.zoom-box')) return
    // The next face is already in the model. A fresh press may arrive while its labels are still moving.
    if (batch.length) { cancel(); onSettle() }
    const hit=(dx,dy)=>{
      const plane=rig.ownerDocument.elementFromPoint(e.clientX+dx,e.clientY+dy)?.closest('[data-slot],.plane[data-edge]')
      return plane && rig.contains(plane) ? plane : null
    }
    const direct=hit(0,0)
    // Sample just across a joint, including the rounded four-way seam. Preserve a gap's native click target.
    const face=direct || hit(-5,0) || hit(5,0) || hit(0,-5) || hit(0,5) || hit(-6,-6) || hit(6,6)
    if (!face) return
    const block=face.closest('.cubie')
    const [x,y]=pieces.find(p=>p.el===block).pos
    return {capture:direct || e.target,slot:positionOf([x,y,1])}
  }
  function cueSlice(g,move) {
    const state=move && (Math.abs(g.travel)>=g.threshold ? 'ready':'preview')
    if (g.cue?.band===move?.band && g.cue?.state===state) return
    for (const el of g.cue?.targets || []) delete el.dataset.sliceDrag
    if (!move) return
    const tiles=[...rig.querySelectorAll('[data-slot]')].filter(el=>includesPiece(spaces[el.dataset.slot],move.axis,move.side))
    const targets=[controls.querySelector('[data-slice='+move.band+']'),...tiles]
    for (const el of targets) el.dataset.sliceDrag=state
    g.cue={band:move.band,state,targets}
  }
  function escapeGesture(e) {
    // A press on a seam or a side can leave focus on the document instead of a cube button.
    if (e.key!=='Escape') return
    e.preventDefault()
    e.stopPropagation()
    endGesture()
  }
  function endGesture(commit=false) {
    if (!gesture) return
    const g = gesture
    gesture = null
    rig.ownerDocument.removeEventListener('keydown',escapeGesture,true)
    if (g.capture.hasPointerCapture(g.id)) g.capture.releasePointerCapture(g.id)
    preview('y',0,0)
    cueSlice(g)
    if (!g.move && commit && !g.tap) return
    suppress = g
    setTimeout(()=>{if (suppress === g) suppress=null},350)
    if (!g.move) {
      // Touch browsers can omit the click immediately after a swipe. Activate once on release.
      if (commit && g.tap.isConnected) g.tap.click()
      return
    }
    if (commit && Math.abs(g.travel) >= g.threshold) {
      rig.dispatchEvent(new Event('decision-turn',{bubbles:true}))
      const finish = g.orbit ? onOrbit : onTwist
      finish({...g.move,offset:g.angle})
    } else if (!withoutMotion() && !flat()) {
      const {axis,side} = g.move
      play(pieces.filter(p=>includesPiece(p.pos,axis,side)).map(p=>p.el.animate([
        {transform:rotation(axis,g.angle)},{transform:rotation(axis,0)}
      ],{duration:260,easing:'cubic-bezier(.19,.82,.37,1.16)'})))
    }
  }
  picture.addEventListener('pointerdown',e=>{
    if (!e.isPrimary) { endGesture(); return }
    const tile = e.target.closest('[data-slot]')
    const orbit = root.classList.contains('presenting') || panel()
    if (flat() || e.button!==0) return
    if (!tile && e.target.closest('button,select,input,a,summary')) return
    const origin=orbit ? {capture:tile || e.target} : sliceOrigin(e)
    if (!origin) return
    suppress = null
    // Keep the original click target until the pointer actually drags.
    origin.capture.setPointerCapture(e.pointerId)
    const threshold=!orbit && e.pointerType==='mouse' ? 18 : 28
    const tap=orbit && e.pointerType==='touch' ? tile : null
    gesture = {id:e.pointerId, x:e.clientX, y:e.clientY, orbit, threshold, tap, ...origin}
    rig.ownerDocument.addEventListener('keydown',escapeGesture,true)
  })
  function steer(e) {
    if (!gesture || gesture.id !== e.pointerId) return
    const g = gesture
    const dx=e.clientX-g.x, dy=e.clientY-g.y
    if (!g.move && Math.hypot(dx,dy)<(g.orbit ? 8 : 6)) return
    if (!g.move && e.type==='pointermove') {
      g.capture = rig
      rig.setPointerCapture(g.id)
    }
    if (g.orbit) {
      if (!g.move) {
        // A new swipe starts at the face already accepted by the preceding turn.
        if (batch.length) cancel()
        g.move = {axis:Math.abs(dx)>Math.abs(dy)?'y':'x',side:0}
      }
    } else {
      // Correct an initial wobble once the other axis clearly leads. Hold steady near the diagonal.
      const lead=Math.abs(dx)-Math.abs(dy)
      const clear=Math.abs(lead)>Math.max(4,Math.max(Math.abs(dx),Math.abs(dy))*.2)
      const row=!g.move || clear ? lead>=0 : g.move.axis==='y'
      g.move = sliceTurn(row ? (g.slot<2?'top':'bottom') : (g.slot%2?'right':'left'))
    }
    g.travel = g.move.axis==='y' ? dx : -dy
    g.move.sign = g.travel<0 ? -1 : 1
    g.angle = 79*Math.tanh(g.travel/108)
    if (!g.orbit) cueSlice(g,g.move)
    preview(g.move.axis,g.move.side,g.angle)
  }
  picture.addEventListener('pointermove',steer)
  picture.addEventListener('pointerup',e=>{
    if (e.pointerId!==gesture?.id) return
    // A quick flick may reach the threshold only at release.
    steer(e)
    endGesture(true)
  })
  for (const name of ['pointercancel','lostpointercapture']) {
    picture.addEventListener(name,e=>{
      if (name==='lostpointercapture' && e.target!==gesture?.capture) return
      if(e.pointerId===gesture?.id) endGesture()
    })
  }
  picture.addEventListener('click',event=>{
    if (!rig.contains(event.target) && !root.classList.contains('presenting')) return
    if ((suppress != null && event.detail && (event.pointerId===suppress.id || !event.pointerId)) || (batch.length && event.detail)) {
      event.preventDefault()
      event.stopImmediatePropagation()
      return
    }
    const edge = event.target.closest('[data-edge]')
    if (edge) { event.stopPropagation(); onEdge(edge.dataset.edge) }
  },true)
  controls.addEventListener('click',event=>{
    const btn=event.target.closest('button')
    if(!btn) return
    if(btn===splitButton) explode(!open)
    else if(btn===reset) { onReset(); controls.querySelector('[data-slice]').focus({preventScroll:true}) }
    else if(btn.dataset.slice) onTwist({...sliceTurn(btn.dataset.slice),byButton:true})
  })
  return {
    paint, burst, cancel, preview, explode,
    moving:()=>Boolean(batch.length || gesture?.move),
    isOpen:()=>open,
    abort:()=>{ if (!gesture) return false; endGesture(); return true },
    snap(){cancel();preview('y',0,0)},
    announce(move,values){
      live.textContent = (cubeWords[move.band] || 'Cube') + '. ' + values.filter((_,i)=>includesPiece(spaces[i],move.axis,move.side)).map(v=>v.title).join('. ')
    }
  }
}
