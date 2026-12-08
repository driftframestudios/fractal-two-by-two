import {activityReadings,readingNames} from './face-readings.mjs'
import {symbolIcon} from './face-symbols.mjs'

export const facetNames=['tool','check','evidence','owner']
const legacy=['implementation','check','case','alternative']
export function facetFor(id,contextual) {
  const from=contextual ? legacy : facetNames
  const to=contextual ? facetNames : legacy
  return to[from.indexOf(id)] ?? id
}

export function exampleRows(rows,plan) {
  if(!plan)return rows
  return rows.map(([,,id])=>{
    const {values:[activity,method],action}=plan.activities[id]
    return [activity,method,id,action]
  })
}

export function implementationRows(row,example) {
  return activityReadings(row,example).slice(2).map(({title,context},i)=>[title,title,facetNames[i],context])
}

export const readingControls=()=>`
  <div class="case-views" role="group" aria-label="Show on the activity cube" hidden>
    ${readingNames.map((label,i)=>'<button type="button" data-reading="'+i+'">'+
      symbolIcon(label.toLowerCase())+label+'</button>').join('')}
  </div>`

// All prose and destinations here come from the authored, local scenario catalog.
export function explainExample(host,example) {
  const {values:[activity,method,tool,,evidence,owner],action,probe,record,responsibility}=example
  host.innerHTML='<h4>'+method+' · '+activity+'</h4><p>'+action+'</p>'+
    '<h4>Example tool · '+tool+'</h4><p>'+example.fit+'</p>'+
    '<a href="'+example.url+'" target="_blank" rel="noopener noreferrer">'+tool+' documentation</a>'+
    '<h4>What to check</h4><p>'+probe+'</p><dl class="proof-pair"><dt>Evidence</dt><dd>'+evidence+'</dd><dt>Owner</dt><dd>'+owner+'</dd></dl>'+
    '<p>'+record+' '+responsibility+'</p>'
}

export function compareExamples(host,plan,method,face) {
  const peers=plan?.cases.filter(c=>c.readings[method]) ?? []
  host.hidden=!peers.length
  if(!peers.length){host.replaceChildren();return}
  const key=[plan.example,method,face,...peers.map(c=>c.id)].join('/')
  if(host.dataset.source===key && host.childElementCount)return
  host.dataset.source=key
  host.innerHTML='<h4>'+readingNames[face]+' in other scenarios</h4>'+
    peers.map(c=>'<button type="button" data-peer="'+c.id+'" data-variant="'+c.variant+'"><span>Preview '+c.name+
      '</span><strong>'+c.readings[method].values[face]+'</strong></button>').join('')
}
