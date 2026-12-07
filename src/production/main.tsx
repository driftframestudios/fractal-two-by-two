import type {OpenTool, mountTools} from './tools'

const scene = document.getElementById('decision-stage')

if (scene) {
  void import('../../study/scene.mjs').then(()=>import('./session').then(m=>m.session()).catch(()=>{
    scene.querySelector('[role=status]')!.textContent='The cube is ready. Open Rules and sharing to retry the saved decision.'
  })).catch(error => {
    window.dispatchEvent(new Event('decision-startup-error'))
    console.error(error)
  })
  startToolHost(scene)
}

function startToolHost(scene: HTMLElement) {
  const modulePath = scene.dataset.toolModule
  if (!modulePath) return
  const moduleUrl = new URL(modulePath, document.baseURI)

  const host = document.createElement('div')
  host.id = 'production-tools'
  const message = document.createElement('p')
  const retry = document.createElement('button')
  const close = document.createElement('button')
  retry.type = close.type = 'button'
  retry.textContent = 'Try again'
  close.textContent = 'Close'
  host.append(message, retry, close)
  host.hidden = true
  function theme() {
    host.dataset.theme=scene.dataset.theme
    for (const name of Array.from(scene.style)) if (name.startsWith('--'))
      host.style.setProperty(name,scene.style.getPropertyValue(name))
  }
  theme()
  new MutationObserver(theme).observe(scene,{attributes:true,attributeFilter:['data-theme']})

  let pending: OpenTool | undefined
  let activate: ReturnType<typeof mountTools> | undefined
  let loading = false
  let attempts = 0

  function open(request: OpenTool) {
    if (activate) return activate(request)
    pending = request
    if (loading) return

    if (!host.isConnected) scene.after(host)
    host.hidden = false
    message.setAttribute('role', 'status')
    message.textContent = 'Opening decision tools…'
    retry.hidden = true

    close.focus()

    const url = new URL(moduleUrl)
    if (attempts > 0) url.searchParams.set('retry', String(attempts))
    attempts++
    loading = true
    void import(/* @vite-ignore */ url.href).then((module: {mountTools: typeof mountTools}) => {
      activate = module.mountTools(scene, host)
      host.hidden = true
      if (pending) activate(pending)
      pending = undefined
    }).catch(() => {
      message.setAttribute('role', 'alert')
      message.textContent = 'Decision tools couldn’t open. Your current choice is still available.'
      retry.hidden = false
    }).finally(() => { loading = false })
  }

  retry.addEventListener('click', () => { if (pending) open(pending) })
  close.addEventListener('click', () => {
    host.hidden = true
    pending?.opener.focus({preventScroll: true})
    pending = undefined
  })
  scene.addEventListener('decision-tool', event => {
    const request = (event as CustomEvent<OpenTool>).detail
    if (typeof request?.id === 'string' && request.opener instanceof HTMLElement && scene.contains(request.opener)) open(request)
  })
}
