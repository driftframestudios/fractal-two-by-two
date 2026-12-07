// Adapted from Native Investment Studio's rate-controls.mjs under Apache-2.0.
// Whole units work for both rate and throughput. The receiving field owns the draft.
let sequence = 0
const DETENT_DEGREES = 30
function adjusted(amount, step, steps, minimum) {
  const lower = -Math.floor((amount - minimum) / step)
  const upper = Math.floor((Number.MAX_SAFE_INTEGER - amount) / step)
  return amount + Math.max(lower, Math.min(steps, upper)) * step
}

export function mountDials({ host, precision, label, minimum, increments, captionFor, valueText, read, write }) {
  const document = host.ownerDocument,
    window = document.defaultView,
    instance = `native-rate-${++sequence}`
  const element = document.createElement('div')
  element.className = 'native-rate-controls'
  const dials = document.createElement('div')
  dials.className = 'native-rate__dials'
  element.append(dials)
  host.append(element)
  host.classList.add('studio-quantity-module', 'studio-rate')
  let disposed = false
  const mounted = increments.map((units, index) => {
    const size = index === 0 ? 'coarse' : 'fine',
      part = document.createElement('div')
    part.className = 'native-rate__part'
    const caption = document.createElement('label')
    caption.className = 'native-rate__label'
    caption.textContent = captionFor(units)
    const dial = document.createElement('div')
    dial.className = `native-knob native-rate__dial native-rate__dial--${size}`
    dial.dataset.rateDial = size
    const ticks = document.createElement('div'),
      face = document.createElement('div'),
      pointer = document.createElement('span')
    ticks.className = 'native-knob__ticks'
    face.className = 'native-knob__face'
    pointer.className = 'native-knob__pointer'
    ticks.setAttribute('aria-hidden', 'true')
    face.setAttribute('aria-hidden', 'true')
    face.append(pointer)
    const knob = document.createElement('input')
    Object.assign(knob, {
      type: 'range',
      min: '-1',
      max: '1',
      step: '1',
      value: '0',
      id: `${instance}-${size}`,
    })
    knob.dataset.rateStep = String(units)
    knob.setAttribute('aria-label', `${caption.textContent} · ${typeof label === 'function' ? label() : label}`)
    knob.setAttribute('aria-controls', precision.id)
    caption.htmlFor = knob.id
    dial.append(ticks, face, knob)
    part.append(caption, dial)
    dials.append(part)
    const forcedColors = window.matchMedia('(forced-colors: active)'),
      cleanup = []
    let gesture = null,
      angle = 0
    const listen = (target, type, handler) => {
      target.addEventListener(type, handler)
      cleanup.push(() => target.removeEventListener(type, handler))
    }
    function current() {
      if (disposed) return null
      const view = read()
      return view?.token && view.raw.trim() && Number.isSafeInteger(view.amount) && view.amount >= minimum ? view : null
    }
    function paintAngle() {
      dial.style.setProperty('--native-knob-angle', `${angle % 360}deg`)
    }
    function release(restore = false) {
      const captured = gesture
      if (!captured) return
      gesture = null
      delete dial.dataset.dragging
      knob.value = '0'
      if (dial.hasPointerCapture(captured.pointerId))
        dial.releasePointerCapture(captured.pointerId)
      const view = current()
      if (
        restore &&
        view?.token === captured.token &&
        view.raw === captured.lastRaw
      ) {
        angle = captured.initialAngle
        paintAngle()
        if (view.raw !== captured.raw) write(captured.token, captured.raw)
      }
    }
    function refresh() {
      const view = current()
      if (
        gesture &&
        (!view || view.token !== gesture.token || view.raw !== gesture.lastRaw)
      )
        release()
      knob.disabled = !view
      dial.dataset.valueState = view ? 'available' : 'unavailable'
      knob.min =
        view && adjusted(view.amount, units, -1, minimum) !== view.amount
          ? '-1'
          : '0'
      knob.max =
        view && adjusted(view.amount, units, 1, minimum) !== view.amount
          ? '1'
          : '0'
      knob.value = '0'
      knob.setAttribute('aria-label', `${caption.textContent} · ${typeof label === 'function' ? label() : label}`)
      knob.setAttribute(
        'aria-valuetext',
        view ? valueText(view.amount) : (typeof label === 'function' ? label() : label),
      )
      paintAngle()
    }
    function shift(steps, token = current()?.token) {
      const view = current()
      if (!view || view.token !== token) {
        release()
        return
      }
      const next = adjusted(view.amount, units, steps, minimum)
      knob.value = '0'
      if (next === view.amount) return
      const value = String(next)
      if (gesture) gesture.lastRaw = value
      else {
        angle += ((next - view.amount) / units) * DETENT_DEGREES
        paintAngle()
      }
      write(token, value)
    }
    function pointerAngle(event) {
      const box = knob.getBoundingClientRect(),
        x = event.clientX - box.left - box.width / 2,
        y = event.clientY - box.top - box.height / 2
      return Math.hypot(x, y) < 4 ? null : (Math.atan2(y, x) * 180) / Math.PI
    }
    function turn(event) {
      if (!gesture || event.pointerId !== gesture.pointerId) return
      const view = current()
      if (
        !view ||
        view.token !== gesture.token ||
        view.raw !== gesture.lastRaw
      ) {
        release()
        return
      }
      const nextAngle = pointerAngle(event)
      if (nextAngle === null) return
      const delta = ((nextAngle - gesture.lastAngle + 540) % 360) - 180
      gesture.lastAngle = nextAngle
      gesture.travel += delta
      angle += delta
      if (
        Math.abs(delta) >= 2 ||
        Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) >= 4
      )
        gesture.moved = true
      paintAngle()
      const steps = Math.trunc(gesture.travel / DETENT_DEGREES)
      if (steps) {
        gesture.travel -= steps * DETENT_DEGREES
        shift(steps, gesture.token)
      }
    }
    listen(knob, 'input', () => {
      const steps = Number(knob.value)
      if (steps) shift(steps)
    })
    listen(dial, 'pointerdown', (event) => {
      if (
        forcedColors.matches ||
        gesture ||
        !event.isPrimary ||
        event.button !== 0
      )
        return
      const view = current()
      if (!view) return
      event.preventDefault()
      knob.focus({ preventScroll: true })
      const afterFocus = current()
      if (
        !afterFocus ||
        afterFocus.token !== view.token ||
        afterFocus.raw !== view.raw
      )
        return
      const startAngle = pointerAngle(event)
      if (startAngle === null) return
      dial.setPointerCapture(event.pointerId)
      const captured = current()
      if (
        !captured ||
        captured.token !== view.token ||
        captured.raw !== view.raw
      ) {
        if (dial.hasPointerCapture(event.pointerId))
          dial.releasePointerCapture(event.pointerId)
        return
      }
      gesture = {
        pointerId: event.pointerId,
        token: view.token,
        raw: view.raw,
        lastRaw: view.raw,
        initialAngle: angle,
        lastAngle: startAngle,
        travel: 0,
        moved: false,
        x: event.clientX,
        y: event.clientY,
      }
      dial.dataset.dragging = 'true'
    })
    listen(dial, 'pointermove', turn)
    listen(dial, 'pointerup', (event) => {
      if (gesture?.pointerId !== event.pointerId) return
      turn(event)
      if (!gesture) return
      if (!gesture.moved) {
        const box = knob.getBoundingClientRect(),
          offset = event.clientX - box.left - box.width / 2
        if (Math.abs(offset) >= 4) shift(offset > 0 ? 1 : -1, gesture.token)
      }
      release()
      refresh()
    })
    // Escape and explicit cancellation restore the starting amount. Blur retains the visible draft.
    listen(dial, 'lostpointercapture', (event) => {
      if (gesture?.pointerId === event.pointerId) release()
    })
    listen(dial, 'pointercancel', (event) => {
      if (gesture?.pointerId === event.pointerId) release(true)
    })
    listen(knob, 'blur', () => release())
    listen(knob, 'keydown', (event) => {
      if (gesture && event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        release(true)
      } else if (gesture) release()
    })
    listen(window, 'blur', () => release())
    listen(forcedColors, 'change', () => {
      release(true)
      refresh()
    })
    refresh()
    return {
      refresh: refresh,
      release: release,
      dispose() {
        release()
        cleanup.splice(0).forEach((remove) => remove())
        knob.disabled = true
      },
    }
  })
  function refresh() {
    if (disposed) return
    mounted.forEach((dial) => dial.refresh())
  }
  refresh()
  return Object.freeze({
    refresh: refresh,
    release(restore = false) {
      mounted.forEach((dial) => dial.release(restore))
    },
    dispose() {
      if (disposed) return
      disposed = true
      mounted.forEach((dial) => dial.dispose())
      element.remove()
      host.classList.remove('studio-quantity-module', 'studio-rate')
    },
    element: element,
    precision: precision,
  })
}
