import {MAX_FILE} from './bounds.ts'
import type {DecisionStore} from './store.ts'
import {isRecord} from './types.ts'

export function bindHistory(store: DecisionStore, browser: Window = window) {
  let includeAssumptions=false, loadedAddress='', status:'valid'|'invalid'='valid'
  const key='adjustableDecisionV1'
  function save(mode:'push'|'replace', keepAddress=false) {
    const here=new URL(browser.location.href)
    if (!keepAddress) {
      const link=store.shareHash(includeAssumptions)
      // Very large decisions remain available locally and through the file export.
      const fallback=link.ok ? link : store.shareHash(false)
      here.hash=fallback.ok ? fallback.value : ''
    }
    const memory={hash:here.hash, text:store.exportScenario({includeAssumptions:true,includeMemory:true}), includeAssumptions}
    const old=isRecord(browser.history.state) ? browser.history.state : {}
    try {
      browser.history[mode==='push' ? 'pushState' : 'replaceState']({...old,[key]:memory},'',here.href)
      loadedAddress=here.href; status='valid'
    } catch {store.report({code:'limit',area:store.getSnapshot().area,field:'history',message:'The browser could not save this history entry.',next:'Save a scenario file before leaving this page.'})}
  }
  function load(initial=false,fromPop=false) {
    const href=browser.location.href, hash=browser.location.hash
    if (!initial && !fromPop && href===loadedAddress) return
    loadedAddress=href
    const memory=browser.history.state?.[key]
    if (isRecord(memory) && memory.hash===hash && typeof memory.text==='string' && memory.text.length<=MAX_FILE) {
      includeAssumptions=memory.includeAssumptions===true
      const r=store.openScenario(memory.text,'history'); status=r.ok ? 'valid' : 'invalid'; return
    }
    if (hash.startsWith('#scenario=')) {
      includeAssumptions=false
      const r=store.openScenario(hash,'history'); status=r.ok ? 'valid' : 'invalid'
      if (r.ok) {
        // Keep the exact shared URL on first open, including its explicit assumptions.
        save('replace',true)
      }
    } else if (initial) save('replace',true)
    else {
      // A previously untracked navigation to the app starts at the opening decision.
      const fresh=browser.history.state?.[key]
      if (!fresh && !hash) {store.startAgain('history');save('replace',true);return}
    }
  }
  load(true)
  const stop=store.subscribe((_, event)=>{
    if (event.origin!=='history') save(status==='invalid' ? 'replace':'push')
  })
  const onPop=()=>load(false,true), onHash=()=>load()
  browser.addEventListener('popstate',onPop); browser.addEventListener('hashchange',onHash)
  return {
    sharesAssumptions() {return includeAssumptions},
    setShareAssumptions(value:boolean) {includeAssumptions=value;save('replace')},
    keep() {store.keep();save('replace')},
    destroy() {stop();browser.removeEventListener('popstate',onPop);browser.removeEventListener('hashchange',onHash)}
  }
}
