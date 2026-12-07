// The displayed cube supplies the projection. No page image or external assets are read.
const pixels = value => parseFloat(value) || 0
const token = (style, name) => style.getPropertyValue('--' + name).trim()
const paint = (style, fallback) => /^(transparent|rgba\(0, 0, 0, 0\))$/.test(style.backgroundColor)
  ? fallback : style.backgroundColor

// Absolute children use the padding box. Offset their origins to the outer border.
// Insert all probes before measuring so the browser can resolve the scene in one pass.
function surfaces(rig) {
  const doc = rig.ownerDocument
  const planes = [...rig.querySelectorAll('.plane.exterior, .separated .plane.inside')]
  const probes = []
  const visible = []
  try {
    for (const plane of planes) {
      const style = getComputedStyle(plane)
      if (!plane.getClientRects().length || style.visibility !== 'visible' || style.opacity === '0') continue
      const width = pixels(style.width) || plane.offsetWidth
      const height = pixels(style.height) || plane.offsetHeight
      if (!width || !height) continue
      const corners = [['left','top'],['right','top'],['right','bottom'],['left','bottom']].map(([x,y]) => {
        const marker = doc.createElement('span')
        marker.setAttribute('aria-hidden','true')
        marker.style.cssText = 'all:initial;position:absolute;display:block;pointer-events:none;visibility:hidden;width:0;height:0'
        marker.style[x] = '-' + style.getPropertyValue('border-' + x + '-width')
        marker.style[y] = '-' + style.getPropertyValue('border-' + y + '-width')
        return marker
      })
      probes.push({plane,style,width,height,corners})
    }
    for (const {plane,corners} of probes) plane.append(...corners)
    const toward = [0,0,0]
    for (const face of probes) {
      const {plane,width,height,corners} = face
      const [tl,tr,br,bl] = corners.map(p => p.getBoundingClientRect())
      const a = (tr.x - tl.x) / width, b = (tr.y - tl.y) / width
      const c = (bl.x - tl.x) / height, d = (bl.y - tl.y) / height
      // A back-facing plane has the opposite winding. Edge-on planes have no area.
      const area = a*d - b*c
      if (area < .0001) continue
      const side = plane.classList
      if (side.contains('right')) toward[0] = area
      if (side.contains('left')) toward[0] = -area
      if (side.contains('top')) toward[1] = -area
      if (side.contains('bottom')) toward[1] = area
      if (side.contains('front')) toward[2] = area
      if (side.contains('back')) toward[2] = -area
      face.vertices = [tl,tr,br,bl]
      face.matrix = [a,b,c,d,tl.x,tl.y]
      visible.push(face)
    }
    // In separated mode a near piece can cover the inner walls of a farther one.
    for (const face of visible) {
      const pos = face.plane.closest('[data-location]').dataset.location.split(',').map(Number)
      face.depth = pos.reduce((total,v,i) => total + toward[i]*v,0)
    }
    return visible.sort((a,b) => a.depth - b.depth)
  } finally {
    for (const {corners} of probes) for (const marker of corners) marker.remove()
  }
}

function fit(ctx, text, style, width, height, size = pixels(style.fontSize)) {
  const words = text.trim().split(/\s+/)
  const weight = style.fontWeight
  const leading = Math.max(1.08,Math.min(1.28,pixels(style.lineHeight)/pixels(style.fontSize) || 1.12))
  for (;;) {
    ctx.font = weight + ' ' + size + 'px ' + style.fontFamily
    const lines = []
    let line = ''
    for (const word of words) {
      const next = line ? line + ' ' + word : word
      if (line && ctx.measureText(next).width > width) { lines.push(line); line = word }
      else line = next
    }
    lines.push(line)
    const step = size * leading
    const widest = Math.max(...lines.map(s => ctx.measureText(s).width))
    if ((step*lines.length <= height && widest <= width) || size <= 1) {
      return {lines, step, height:step*lines.length, font:ctx.font}
    }
    size *= Math.min(.96,width/widest)
  }
}

function write(ctx, block, x, y, color, align='left') {
  ctx.font = block.font
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  block.lines.forEach((line,i) => ctx.fillText(line,x,y + (i+.5)*block.step))
}

function disk(ctx,x,y,r,color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fill()
}

function artwork(ctx,button,art,ink,style) {
  const x = art.offsetLeft, y = art.offsetTop, w = art.offsetWidth, h = art.offsetHeight
  if (!w || !h || getComputedStyle(art).visibility !== 'visible') return
  ctx.save()
  ctx.translate(x,y)
  ctx.fillStyle = ink
  if (button.classList.contains('pin')) {
    ctx.globalAlpha = Number(getComputedStyle(art).opacity)
    if (button.classList.contains('tiffany')) {
      ctx.lineWidth = Math.min(3,h/3)
      ctx.strokeStyle = ink
      const inset = ctx.lineWidth / 2
      ctx.strokeRect(inset,inset,w-2*inset,h-2*inset)
    } else if (button.classList.contains('cobalt')) {
      ctx.fillRect(0,0,w*.28,h)
      ctx.fillRect(w*.43,0,w*.57,h)
    } else ctx.fillRect(0,0,w,h)
  } else if (button.classList.contains('cobalt')) {
    disk(ctx,w*.37,h*.5,h*.28,token(style,'tiffany'))
    disk(ctx,w*.63,h*.5,h*.28,token(style,'gold'))
  } else if (button.classList.contains('coral')) {
    disk(ctx,w/2,h/2,w/2,ink)
    ctx.fillStyle = style.backgroundColor
    ctx.fillRect(0,h*.46,w,h*.08)
  } else if (button.classList.contains('gold')) {
    for (const [offset,color] of [[w*.17,ink],[0,token(style,'cobalt')]]) {
      ctx.beginPath()
      ctx.moveTo(offset,h)
      ctx.arc(offset,h,w,-Math.PI/2,0)
      ctx.closePath()
      ctx.fillStyle = color
      ctx.fill()
    }
  } else {
    ctx.beginPath()
    ctx.moveTo(w,h)
    ctx.arc(w,h,w,Math.PI,Math.PI*1.5)
    ctx.closePath()
    ctx.clip()
    for (let x=0; x<w; x+=w*.28) ctx.fillRect(x,0,w*.17,h)
  }
  ctx.restore()
}

function drawSticker(ctx,button) {
  const style = getComputedStyle(button)
  const w = pixels(style.width), h = pixels(style.height)
  const ink = style.color, fill = paint(style,token(style,'paint'))
  const selected = button.getAttribute('aria-pressed') === 'true'
  const pad = pixels(style.paddingLeft) || w*.08
  const room = w - pad - pixels(style.paddingRight)
  const bottom = h - pixels(style.paddingBottom)
  const title = button.querySelector('strong')
  const amount = button.querySelector('.amount')
  const facet = button.querySelector('.facet-label')
  const art = button.querySelector('.art')
  ctx.save()
  ctx.translate(button.offsetLeft,button.offsetTop)
  ctx.fillStyle = fill
  ctx.fillRect(0,0,w,h)
  const highlighted = button.matches('.pin.tracking')
  const border = highlighted ? 3 : pixels(style.borderTopWidth)
  if (border) {
    ctx.strokeStyle = highlighted ? ink : style.borderTopColor
    ctx.lineWidth = border
    const radius = pixels(style.borderTopLeftRadius)
    ctx.beginPath()
    ctx.roundRect(border/2,border/2,w-border,h-border,Math.max(0,radius-border/2))
    ctx.stroke()
  }
  const mark = Math.min(w,h)*.145
  const top = Math.max(pad,selected ? mark+h*.08 : 0)
  let floor = bottom
  if (amount?.textContent.trim()) {
    const small = fit(ctx,amount.textContent,getComputedStyle(amount),room,h*.23)
    write(ctx,small,pad,floor-small.height,ink)
    floor -= small.height + h*.035
  }
  const label = fit(ctx,title.textContent,getComputedStyle(title),room,Math.max(1,floor-top-(facet?h*.14:0)))
  const titleY = floor - label.height
  if (facet) {
    const fs = getComputedStyle(facet)
    const cap = fs.textTransform === 'uppercase' ? facet.textContent.toUpperCase() : facet.textContent
    write(ctx,fit(ctx,cap,fs,room-(selected?mark:0),titleY-pad-h*.025),pad,pad,fs.color)
  } else if (art && art.offsetTop + art.offsetHeight < titleY + 1) {
    artwork(ctx,button,art,ink,style)
  }
  write(ctx,label,pad,titleY,ink)
  if (selected) {
    const x = w - mark*.94, y = mark*.94
    disk(ctx,x,y,mark*.5,ink)
    ctx.strokeStyle = fill
    ctx.lineWidth = mark*.11
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x-mark*.23,y)
    ctx.lineTo(x-mark*.06,y+mark*.17)
    ctx.lineTo(x+mark*.23,y-mark*.17)
    ctx.stroke()
  }
  ctx.restore()
}

function drawEdge(ctx,face,tag) {
  if (!tag?.getClientRects().length) return
  const style = getComputedStyle(tag)
  if (style.visibility !== 'visible') return
  const vertical = face.plane.classList.contains('right')
  const size = vertical ? face.height : face.width
  const pad = pixels(style.paddingLeft)
  const label = fit(ctx,tag.textContent,style,size - 2*pad - 4,pixels(style.lineHeight)*1.1)
  ctx.save()
  ctx.translate(face.width/2,face.height/2)
  if (vertical) ctx.rotate(Math.PI/2)
  const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform)
  ctx.scale(1,Math.hypot(matrix.c,matrix.d))
  ctx.font = label.font
  const width = ctx.measureText(tag.textContent).width + 2*pad
  const height = label.height + pixels(style.paddingTop)*2
  ctx.fillStyle = style.backgroundColor
  ctx.beginPath()
  ctx.roundRect(-width/2,-height/2,width,height,3)
  ctx.fill()
  write(ctx,label,0,-label.height/2,style.color,'center')
  ctx.restore()
}

function drawPlane(ctx,face,theme,contrast) {
  const {plane,style,width:w,height:h} = face
  ctx.save()
  ctx.transform(...face.matrix)
  ctx.beginPath()
  ctx.roundRect(0,0,w,h,pixels(style.borderTopLeftRadius))
  ctx.clip()
  if (plane.classList.contains('inside')) {
    const core = ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2)
    for (const [stop,color] of [[0,'#293850'],[.14,'#293850'],[.14,'#182437'],[.22,'#182437'],[.22,'#27364c'],[.25,'#111c31']]) {
      core.addColorStop(stop,color)
    }
    ctx.fillStyle = core
    ctx.fillRect(0,0,w,h)
    ctx.strokeStyle = '#3a4960'
    ctx.lineWidth = 4
    ctx.stroke()
  } else {
    ctx.fillStyle = paint(style,token(style,'paint') || token(style,'shell'))
    ctx.fillRect(0,0,w,h)
    const button = plane.querySelector('.sticker')
    if (button) drawSticker(ctx,button)
    else {
      if (!contrast) {
        const sheen = ctx.createLinearGradient(0,0,w*.5,h)
        sheen.addColorStop(0,plane.classList.contains('top') ? '#ffffff20' : '#ffffff0a')
        sheen.addColorStop(1,'#ffffff00')
        ctx.fillStyle = sheen
        ctx.fillRect(0,0,w,h)
      }
      ctx.strokeStyle = contrast ? theme.color : '#0611228c'
      ctx.lineWidth = contrast ? 4 : 2
      ctx.stroke()
      drawEdge(ctx,face,plane.querySelector('.edge-word'))
    }
  }
  ctx.restore()
}

// Render a PNG for a local preview or download. Wait for in-flight cubie turns
// so one export always describes one settled set of names and surfaces.
export async function snapshotBlob(rig, title = '', axisText = '') {
  const doc = rig.ownerDocument
  const root = rig.closest('#decision-stage')
  // A new decision repaints the face and cancels its predecessor's animation.
  // Never combine the captured question with labels from a later paint.
  const front = rig.querySelector('.sticker')
  const motion = rig.getAnimations({subtree:true}).filter(a =>
    a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().endTime))
  await Promise.allSettled([doc.fonts.ready,...motion.map(a => a.finished)])
  if (!front?.isConnected || !rig.getClientRects().length || rig.matches('.steering, .rolling')) {
    throw new DOMException('The view changed during capture.', 'AbortError')
  }
  const faces = surfaces(rig)
  if (!faces.length) throw new Error('Show the cube before taking a snapshot.')
  const vertices = faces.flatMap(face => face.vertices)
  const x = vertices.map(p => p.x), y = vertices.map(p => p.y)
  const left = Math.min(...x), top = Math.min(...y)
  const width = Math.max(...x)-left, height = Math.max(...y)-top
  const canvas = doc.createElement('canvas')
  const side = 1800, heading = title ? 240 : 0
  canvas.width = side
  canvas.height = side + heading
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This browser could not create the snapshot.')
  const theme = getComputedStyle(root)
  ctx.fillStyle = theme.backgroundColor
  ctx.fillRect(0,0,side,side+heading)
  if (title) {
    const style = getComputedStyle(rig.querySelector('.sticker strong'))
    const text = fit(ctx,title,style,side*.9,axisText ? 132 : 172,70)
    const subtitle = axisText ? fit(ctx,axisText,theme,side*.9,92,42) : null
    const first = (heading - text.height - (subtitle?.height || 0))/2 + 37
    write(ctx,text,side/2,first,theme.color,'center')
    if (subtitle) write(ctx,subtitle,side/2,first+text.height+14,token(theme,'muted'),'center')
  }
  const scale = side*.89/Math.max(width,height)
  ctx.translate(side/2,heading+side/2)
  ctx.scale(scale,scale)
  ctx.translate(-left-width/2,-top-height/2)
  const contrast = root.dataset.theme === 'contrast' || matchMedia('(forced-colors: active)').matches
  for (const face of faces) drawPlane(ctx,face,theme,contrast)
  return new Promise((resolve,reject) => canvas.toBlob(blob => {
    if (blob) resolve(blob)
    else reject(new Error('The browser could not encode this image. Try taking the snapshot again.'))
  },'image/png'))
}

export async function saveSnapshot(rig, title, axisText) {
  const blob = await snapshotBlob(rig,title,axisText)
  const link = rig.ownerDocument.createElement('a')
  const url = URL.createObjectURL(blob)
  link.href = url
  link.download = 'adjustable-2x2.png'
  rig.ownerDocument.body.append(link)
  try { link.click() } finally {
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url),30_000)
  }
  return blob
}
