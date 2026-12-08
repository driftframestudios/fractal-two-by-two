import {areas,estimate} from './copy.mjs'
import {examplesFor,methods} from './methods.mjs'

export const audiences={business:'Business leadership',engineering:'AI engineering'}
const owners={
  use:'The process owner',model:'The service owner',scale:'The on-call lead',data:'The data owner',
  eval:'The release owner',access:'The access owner',retrieval:'The knowledge owner',governance:'The approver',delivery:'The release owner'
}
export function audienceReading({area,face,id,role,work,combined,workUnit,planned}) {
  const entry=face.choices[id]
  if (!entry) return null
  const [,term,method,activity]=examplesFor(face,id)[0], m=methods[method], owner=owners[area]
  const result=estimate(work,workUnit)
  const estimateText=combined || result.reading || (workUnit ? 'Enter a paid-hour rate and checking pace to estimate this workload.' : 'Enter a paid-hour rate and reply checking pace to estimate this workload.')
  if(planned?.activities && role==='engineering')return {
    reading:planned.why,
    title:'Acceptance check · '+workUnit.name,
    next:workUnit.checkpoint
  }
  if(planned && role==='business')return {
    reading:workUnit.owner+' · '+estimateText,
    title:'What to check',
    next:workUnit.checkpoint
  }
  return {
    reading:id==='review' && area==='use'
      ? role==='business' ? (workUnit ? 'The review team needs time to check '+workUnit.unit+'. ' : 'The review team needs capacity for the replies it checks. ')+estimateText
        : (workUnit ? 'Route work to a reviewer. Measure '+workUnit.unit+' checked per paid hour. ' : 'Route drafts to a reviewer before delivery. Measure replies checked per paid hour. ')+estimateText
      : role==='business' ? entry[1]+' '+owner+' reviews the result.' : activity+' '+m.proof,
    title:entry[2] ? 'Next decision · '+areas[entry[2]].label : 'Architecture · '+term,
    next:entry[2] ? areas[entry[2]].prompt+' '+Object.values(areas[entry[2]].choices).map(c=>c[0]).join(' · ')
      : (role==='engineering' ? m.fit+' '+m.proof : owner+' checks this example. '+m.proof)
  }
}

export function mountAudience(host,chooseRole) {
  const controls=document.createElement('div')
  controls.className='audience-tabs'
  controls.setAttribute('role','group')
  controls.setAttribute('aria-label','Read this choice as')
  const buttons=Object.entries(audiences).map(([key,name])=>{
    const b=document.createElement('button')
    b.type='button';b.textContent=name;b.onclick=()=>chooseRole(key)
    controls.append(b);return [key,b]
  })
  const reading=document.createElement('p'),details=document.createElement('details')
  const title=document.createElement('summary'),next=document.createElement('p')
  details.append(title,next);host.append(controls,reading,details)
  return function update(context) {
    const info=audienceReading(context)
    host.hidden=!info
    if (!info) return
    for(const [key,b] of buttons) b.setAttribute('aria-pressed',String(key===context.role))
    reading.textContent=info.reading;title.textContent=info.title;next.textContent=info.next
  }
}
