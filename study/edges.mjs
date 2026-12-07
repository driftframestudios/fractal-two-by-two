import {comparisons} from './copy.mjs'

export function mountEdges(host, nativeHost, onReplace) {
  let edge, area, pair, layout
  const ids = {rows:'Row dimension',cols:'Column dimension'}
  const label = document.createElement('span')
  label.className='field-label'
  label.textContent='Compare another dimension'
  host.append(label)
  const controls=document.createElement('div')
  controls.className='edge-triggers'
  const choices=document.createElement('div')
  choices.id='axis-choices'
  choices.className='edge-options'
  host.append(controls,choices)
  const triggers={}
  for (const [key,name] of Object.entries(ids)) {
    const b=document.createElement('button')
    b.type='button'
    b.textContent=name
    b.setAttribute('aria-controls',choices.id)
    b.onclick=()=>{edge=edge===key ? null : key; render()}
    controls.append(b)
    triggers[key]=b
  }
  function compatible(key) {
    const dim=(key==='rows') !== Boolean(layout.transpose) ? 'y':'x'
    const other=dim==='y'?'x':'y'
    return Object.entries(comparisons).filter(([,p])=>p[other].id===comparisons[pair][other].id)
      .map(([id,p])=>{
        const ends=p[dim].endpoints.map(e=>e[1])
        if (layout[key]) ends.reverse()
        return {id,label:p[dim].label,endpoints:ends.join(' to ')}
      })
  }
  const selects={}
  for (const [key,name] of Object.entries(ids)) {
    const holder=document.createElement('label')
    holder.className='picker'
    const text=document.createElement('span')
    text.className='field-label'
    text.textContent=name
    const sel=document.createElement('select')
    sel.onchange=()=>onReplace(sel.value,{...layout})
    holder.append(text,sel)
    nativeHost.append(holder)
    selects[key]=sel
  }
  function render() {
    host.hidden=nativeHost.hidden=area!=='use'
    if (host.hidden) { edge=undefined; return }
    for (const key of Object.keys(ids)) {
      triggers[key].setAttribute('aria-expanded',String(edge===key))
      const options=compatible(key)
      const sel=selects[key]
      if (sel.value!==pair || sel.dataset.options!==options.map(o=>o.id).join(' ')) {
        sel.replaceChildren(...options.map(o=>new Option(o.label,o.id)))
        sel.dataset.options=options.map(o=>o.id).join(' ')
        sel.value=pair
      }
    }
    choices.hidden=!edge
    if (!edge) return
    choices.replaceChildren(...compatible(edge).map(o=>{
      const b=document.createElement('button')
      b.type='button'
      b.dataset.axisPair=o.id
      b.setAttribute('aria-pressed',String(pair===o.id))
      const axis=document.createElement('strong'), ends=document.createElement('small')
      axis.textContent=o.label; ends.textContent=o.endpoints
      b.append(axis,ends)
      b.onclick=()=>{onReplace(o.id,{...layout});choices.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
      return b
    }))
  }
  return {update(nextArea,nextPair,nextLayout) {area=nextArea; pair=nextPair; layout=nextLayout || {};render()},
    escape() {if (!edge || host.hidden) return false; const old=edge;edge=null;render();triggers[old].focus();return true}}
}
