import {actions,diagnose,requestDeadline,untilAborted} from './recovery'
import {fieldPanel} from './field-loader'
import type {OpenTool, mountTools} from './tools'
import type {ToolHost} from './view-navigation'

const startupCopy={
  navigation:'The cube is ready. Open Rules and sharing to retry the saved decision.',
  opening:'Opening decision tools…',
  failed:'Decision tools couldn’t open. Your current choice is still available.'
} as const

const scene = document.getElementById('decision-stage')

if (scene) {
  const entryHash=location.hash
  const host=startToolHost(scene)
  void import('../../study/scene.mjs').then(async({decisionScene})=>{
    try {
      const [active, navigation]=await Promise.all([
        import('./session').then(module=>module.session()),
        host && import('./view-navigation').then(module=>{
          const id=module.initialTool(new URL(location.href))
          if (id) host.prepare(id)
          return module
        })
      ])
      if(host && navigation) navigation.mountViewNavigation(scene,decisionScene,active,host,entryHash)
    } catch {
      diagnose('navigation','response')
      const status=scene.querySelector('[role=status]')
      if (status) status.textContent=startupCopy.navigation
    }
  }).catch(()=>{
    window.dispatchEvent(new Event('decision-startup-error'))
    diagnose('scene','import')
  })
}

function startToolHost(scene: HTMLElement):ToolHost|undefined {
  const modulePath = scene.dataset.toolModule
  if (!modulePath) return
  const moduleUrl = new URL(modulePath, document.baseURI)

  const host = document.createElement('div')
  host.id = 'production-tools'
  const message = document.createElement('p')
  const retry = document.createElement('button')
  const close = document.createElement('button')
  retry.type = close.type = 'button'
  retry.textContent = actions.retry
  close.textContent = actions.close
  host.append(message, retry, close)
  host.hidden = true
  function theme() {
    host.dataset.theme=scene.dataset.theme
    for (const name of Array.from(scene.style)) if (name.startsWith('--'))
      host.style.setProperty(name,scene.style.getPropertyValue(name))
  }
  theme()
  new MutationObserver(theme).observe(scene,{attributes:true,attributeFilter:['data-theme']})

  let pending: OpenTool | undefined, early:OpenTool|undefined
  let choose:((id:string,opener:HTMLElement)=>void)|undefined
  let activate: ReturnType<typeof mountTools> | undefined
  let loading = false
  let attempts = 0
  const load = (url:URL):Promise<{mountTools:typeof mountTools}> => import(/* @vite-ignore */ url.href)
  let prepared:ReturnType<typeof load>|undefined

  function preparePanel(id:string) {
    // The panel owns the error message and can retry with a fresh asset URL.
    if (id==='field') void fieldPanel().catch(()=>{})
  }

  function open(request: OpenTool) {
    preparePanel(request.id)
    if (activate) return activate(request)
    pending = request
    if (loading && !host.hidden) return

    if (!host.isConnected) scene.after(host)
    host.hidden = false
    message.setAttribute('role', 'status')
    message.replaceChildren(document.createElement('turning-cube'), startupCopy.opening)
    retry.hidden = true

    close.focus()
    if (loading) return

    const url = new URL(moduleUrl)
    if (attempts > 0) url.searchParams.set('retry', String(attempts))
    attempts++
    loading = true
    const signal=AbortSignal.timeout(requestDeadline)
    void untilAborted(prepared ?? load(url),signal).then(module => {
      activate = module.mountTools(scene, host)
      host.hidden = true
      if (pending) activate(pending)
      pending = undefined
    }).catch(() => {
      if (!pending) return
      diagnose('tools',signal.aborted?'timeout':'import')
      message.setAttribute('role', 'alert')
      message.textContent = startupCopy.failed
      retry.hidden = false
    }).finally(() => { prepared = undefined; loading = false })
  }

  retry.addEventListener('click', () => { if (pending) open(pending) })
  // Close can come from the loading shell or the mounted panel before navigation connects.
  host.addEventListener('view-close', () => { early = undefined })
  close.addEventListener('click', () => {
    early = undefined
    if(choose){document.dispatchEvent(new Event('view-close'));return}
    host.hidden = true
    pending?.opener.focus({preventScroll: true})
    pending = undefined
  })
  scene.addEventListener('decision-tool', event => {
    const request = (event as CustomEvent<OpenTool>).detail
    if (['decision','investment','field'].includes(request?.id) && request.opener instanceof HTMLElement && scene.contains(request.opener)) {
      if(choose)choose(request.id,request.opener)
      else {early=request;open(request)}
    }
  })
  return {
    prepare(id){
      preparePanel(id)
      // A shared panel needs the renderer. Opening and retry still belong to open().
      if (loading || activate) return
      prepared = load(moduleUrl)
      void prepared.catch(()=>{})
    },
    suspend(hidden){host.hidden=hidden},
    reveal(id,opener) {
      if(!id){pending=undefined;host.hidden=true;activate?.(null);return}
      if(opener)open({id,opener})
    },
    connect(fn){choose=fn;if(early){fn(early.id,early.opener);early=undefined}}
  }
}
