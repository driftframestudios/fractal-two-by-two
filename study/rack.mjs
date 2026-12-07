import {mountDials} from './dials.mjs'

// Both instruments edit the same named fields used by the estimate and Apply.
export function mountRack(form, labels) {
  const strip = form.querySelector('.inputs')
  const slots = [...strip.children]
  const groups = () => [labels.rate, labels.pace, labels.monthly]
  const nav = document.createElement('nav')
  nav.className = 'rack-nav'
  nav.setAttribute('aria-label',labels.rack)
  nav.innerHTML = '<button type="button" aria-label="' + labels.previousControl + '">←</button><span></span>' +
    '<button type="button" aria-label="' + labels.nextControl + '">→</button>'
  strip.before(nav)
  const [prev,next] = nav.querySelectorAll('button')
  const currentInstrument = () => {
    const end = strip.scrollWidth - strip.clientWidth
    if (end > 0 && strip.scrollLeft >= end - 1) return slots.at(-1)
    return slots.reduce((a,b) =>
    Math.abs(b.offsetLeft - strip.scrollLeft) < Math.abs(a.offsetLeft - strip.scrollLeft) ? b : a)
  }
  function navigate(amount) {
    const index = slots.indexOf(currentInstrument())
    const destination = slots[index + amount]
    if (destination) {
      const end = strip.scrollWidth - strip.clientWidth
      const offset = amount < 0 && destination.offsetLeft >= end ? 0 : destination.offsetLeft
      strip.scrollTo({left:offset,behavior:'auto'})
    }
  }
  function indicate() {
    const index = slots.indexOf(currentInstrument())
    nav.querySelector('span').textContent = groups()[index]
    prev.disabled = index === 0
    next.disabled = index === slots.length - 1
  }
  prev.onclick = () => navigate(-1)
  next.onclick = () => navigate(1)
  strip.addEventListener('scroll',indicate,{passive:true})
  new ResizeObserver(indicate).observe(strip)

  let session = {}
  function enter(field, raw) {
    field.value = raw
    field.dispatchEvent(new Event('input', {bubbles:true}))
  }
  const dials = ['rate','pace'].map((name,i) => {
    const precision = form.elements.namedItem(name)
    const host = document.createElement('div')
    precision.after(host)
    return mountDials({
      host, precision, label:() => labels[name], minimum:Number(precision.min),
      increments:i ? [5,1] : [10,5],
      captionFor:i ? labels.paceStep : labels.rateStep,
      valueText:i ? n => labels.hourlyPace(n) : n => labels.hourlyRate(n),
      read:() => ({token:session,raw:precision.value,amount:precision.valueAsNumber}),
      write:(token,raw) => { if (token === session) enter(precision,raw) }
    })
  })
  const volume = form.elements.namedItem('monthly')
  const fader = document.createElement('div')
  fader.className = 'volume-control'
  fader.innerHTML = '<label for="review-fader">' + labels.fader + '</label>' +
    '<input id="review-fader" type="range" aria-controls="review-monthly" min="0" max="20000" step="1">' +
    '<div><span>0</span><span class="upper"></span></div>'
  volume.after(fader)
  const slider = fader.querySelector('input')
  slider.addEventListener('input', () => enter(volume,slider.value))
  function refresh() {
    indicate()
    nav.setAttribute('aria-label',labels.rack)
    fader.querySelector('label').textContent=labels.fader
    for (const dial of dials) dial.refresh()
    const n = volume.valueAsNumber
    slider.disabled = !Number.isSafeInteger(n) || n < 0
    if (slider.disabled) {
      slider.setAttribute('aria-valuetext',labels.needAmount)
      return
    }
    if (n > Number(slider.max)) slider.max = String(Math.min(Number.MAX_SAFE_INTEGER, n * 2))
    slider.value = String(n)
    slider.setAttribute('aria-valuetext',labels.monthlyReviews(n))
    fader.querySelector('.upper').textContent = Number(slider.max).toLocaleString('en-US')
  }
  return {
    refresh,
    endGesture() {
      for (const dial of dials) dial.release()
      session = {}
    }
  }
}
