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
