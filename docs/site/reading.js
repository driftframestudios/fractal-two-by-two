function apply(mode) {
  document.documentElement.dataset.appearance = mode
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode))
  }
}
let initial = 'dark'
try { initial = localStorage.getItem('docs-appearance') || initial } catch {}
apply(initial)
document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('nav details')
  const wide = matchMedia('(min-width: 56rem)')
  menu.open = wide.matches
  wide.addEventListener('change', () => { menu.open = wide.matches })
  const controls = document.querySelector('[aria-label="Appearance"]')
  apply(initial)
  controls.hidden = false
  controls.addEventListener('click', event => {
    const mode = event.target.dataset.mode
    if (!mode) return
    apply(mode)
    try { localStorage.setItem('docs-appearance',mode) } catch {}
  })
})

// WebKit can focus a scroll region and still leave the comparison columns off screen.
document.addEventListener('keydown', event => {
  if (!event.target.matches('.scroll') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const box = event.target
  if (box.scrollWidth <= box.clientWidth || !['ArrowLeft','ArrowRight'].includes(event.key)) return
  event.preventDefault()
  box.scrollLeft += (event.key === 'ArrowRight' ? 1 : -1) * Math.round(box.clientWidth / 2)
})
