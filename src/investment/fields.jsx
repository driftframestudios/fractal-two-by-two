import React from 'react'
import {fieldError} from './contract.mjs'
import {readPath} from './proposals.mjs'
import {number} from './model.mjs'

export const amountId=path=>'iw-'+path.replaceAll('.','-')
export function Group({title,children,open=false}) {
  return <details className="iw-group" open={open || undefined}><summary>{title}</summary><div className="iw-group-body">{children}</div></details>
}
export function Grid({children}) {return <div className="iw-fields">{children}</div>}
export function Field({s,store,path,label,hint,kind='number',choices,wide=false,onChoice}) {
  const p=s.preview, data=p??s
  const current=path.startsWith('work.')?readPath(data,path):readPath(data.investment,path)
  const raw=p?.raw?.[path]??current??'',error=p?.errors?.[path]
  const id=amountId(path)
  const props={id,'aria-invalid':error?'true':undefined,'aria-describedby':[hint?id+'-hint':null,error?id+'-error':null].filter(Boolean).join(' ')||undefined}
  function input(e) {
    const value=e.target.value
    if(choices && onChoice){onChoice(value);return}
    if(choices || kind==='text') store.edit(path,value,{raw:value,error:value.length>1200?'Use at most 1,200 characters.':''})
    else {
      const trimmed=value.trim(), n=trimmed===''?null:Number(trimmed)
      const spelling=trimmed && !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed)
      store.edit(path,n,{raw:value,error:spelling?'Use a nonnegative number, or clear the field to leave it open.':fieldError(path,n)})
    }
  }
  return <div className={'iw-field'+(wide?' iw-wide':'')}>
    <label htmlFor={id}>{label}</label>
    {choices ? <select {...props} value={current??''} onChange={input}>{choices.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select> :
      <input {...props} type="text" inputMode={kind==='number'?'decimal':'text'} autoComplete="off" value={raw} onChange={input} placeholder={kind==='number'?'Open':undefined}/>}
    {hint && <span id={id+'-hint'} className="iw-hint">{hint}</span>}
    {error && <span id={id+'-error'} className="iw-error">{error}</span>}
  </div>
}
export function Metric({label,value,note}) {
  return <div className="iw-metric"><span>{label}</span><strong>{value}</strong>{note && <small>{note}</small>}</div>
}
export function focusField(path,store) {
  if(path==='human'){store.openRack();return}
  const el=document.getElementById(amountId(path))
  if(!el)return
  for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true
  el.focus()
}
export function PriceRange({s,store,path,label,max=25000,step=100}) {
  const data=s.preview??s,val=readPath(data.investment,path), before=React.useRef(null)
  const ceil=Math.max(max,val??0)
  return <label className="iw-range">{label}
    <input type="range" min="0" max={ceil} step={step} value={val??0} aria-valuetext={'About '+number(val)+' dollars'}
      onPointerDown={()=>{before.current={value:val,raw:s.preview?.raw?.[path]}}}
      onPointerUp={()=>{before.current=null}}
      onPointerCancel={()=>{if(before.current){store.edit(path,before.current.value,{raw:before.current.raw});before.current=null}}}
      onChange={e=>store.edit(path,Number(e.target.value))}/>
  </label>
}
export function Table({caption,headers,rows,numeric=[]}) {
  return <div className="iw-table-wrap"><table className="iw-table"><caption>{caption}</caption>
    <thead><tr>{headers.map((h,i)=><th key={h} scope="col" className={numeric.includes(i)?'iw-num':undefined}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r,i)=><tr key={r.key??i}>{r.map((cell,j)=>{
      const cls=numeric.includes(j)?'iw-num':undefined
      return j===0 ? <th key={j} scope="row" className={cls}>{cell}</th>:<td key={j} className={cls}>{cell}</td>
    })}</tr>)}</tbody></table></div>
}
