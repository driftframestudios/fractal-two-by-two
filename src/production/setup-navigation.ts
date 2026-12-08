import {setups} from '../../study/engineering/setups.mjs'
import {topicNames,scenarioIds} from '../../study/field-location.mjs'
import {catalog,cellFor} from '../decision/catalog'
import {frameAt} from '../decision/reducer'
import {setupTurns} from '../decision/setup'
import type {DecisionStore} from '../decision/store'
import type {Command,Scenario,SetupRef} from '../decision/types'
import {baseView,readingView,choiceReading} from './view-url'
import {currentView,requestView} from './view-state'
import './setup-navigation.css'

export function openSetup(ref?:SetupRef,opener?:HTMLElement){
  const {example='receipts',variant=0,topic='methods'}=ref??{}
  requestView({...readingView(currentView(),'engineering'),example,topic,setup:variant?'alternative':'primary'},opener)
}

export function acceptedTurns(s:Scenario) {
  if(!s.setup)return []
  return setupTurns(s.setup).map(t=>{
    const pair=catalog.pairs.get(t.pair)!
    const selected=cellFor(pair,s.selections[t.pair])
    return {pair,active:frameAt(s).pair===pair.id,title:selected?.outcome.title??'Open choice',
      edited:selected?.outcome.id!==t.outcome}
  })
}

function button(label:string) {
  const b=document.createElement('button')
  b.type='button';b.textContent=label
  return b
}

export function mountSetupNavigation(root:HTMLElement,store:DecisionStore) {
  root.addEventListener('click',e=>{
    const opener=(e.target as Element).closest<HTMLButtonElement>('[data-peer]')
    if(!opener)return
    const example=scenarioIds.find(id=>id===opener.dataset.peer)
    const active=store.getSnapshot().setup,route=currentView()
    if(!example || !active || route.view!=='choice')return
    requestView({...readingView(route,'engineering'),from:'choice',...choiceReading(route),
      example,topic:active.topic,setup:opener.dataset.variant==='1'?'alternative':'primary'},opener)
  })
  const bar=document.createElement('section')
  bar.className='accepted-setup'
  bar.setAttribute('aria-label','Applied scenario')
  const identifier=document.createElement('strong'),message=document.createElement('span')
  const modify=button('Change setup'),undo=button('Undo setup')
  modify.dataset.editSetup=''
  const title=document.createElement('div')
  title.append(identifier,message)
  bar.append(title,modify,undo)
  root.querySelector('header')!.after(bar)
  const matrix=document.createElement('p')
  matrix.className='setup-matrix'
  root.querySelector('.comparison summary')!.after(matrix)
  const drawer=root.querySelector('.presentation-tools')!
  const label=document.createElement('strong')
  label.className='setup-drawer'
  drawer.prepend(label)
  const entry=button('Try a scenario'),showcase=button('Try a scenario')
  root.querySelector('.lab-tools')!.append(entry)
  const stageUndo=button('Undo setup')
  drawer.append(showcase,stageUndo)
  for(const opener of [modify,entry,showcase])opener.onclick=()=>openSetup(store.getSnapshot().setup,opener)
  let applied:Scenario|undefined
  stageUndo.onclick=undo.onclick=()=>{
    if(store.getSnapshot()!==applied)return
    const result=store.undo()
    if(result.ok){
      if(root.classList.contains('presenting'))showcase.focus()
      else if(result.value.setup)modify.focus()
      else entry.focus()
    }
  }
  function render(s:Scenario){
    const ref=s.setup
    bar.hidden=matrix.hidden=label.hidden=!ref
    entry.hidden=!!ref
    showcase.textContent=ref?'Change setup':'Try a scenario'
    undo.hidden=stageUndo.hidden=applied!==s
    if(!ref)return
    const c=setups[ref.example],policy=c.variants[ref.variant]
    const text=c.name+' · '+policy.name
    identifier.textContent=label.textContent=text
    const turns=acceptedTurns(s)
    message.textContent=[topicNames[ref.topic],s.exampleFigures?'Example figures':'',turns.some(t=>t.edited)?'Edited choices':''].filter(Boolean).join(' · ')
    matrix.textContent=text+' · '+turns.map(t=>t.title).join(' → ')
    const old=bar.querySelectorAll('button[data-turn-pair]')
    turns.forEach(({pair,title,active,edited},index)=>{
      let b=old[index] as HTMLButtonElement
      if(!b){b=button('');bar.insertBefore(b,modify)}
      b.textContent=(index+1)+' · '+title+(edited?' *':'')
      b.dataset.turnPair=pair.id
      b.setAttribute('aria-pressed',String(active))
      b.setAttribute('aria-label',title+' · '+catalog.areas.get(pair.area)!.label+(edited?' · Edited':''))
      b.onclick=()=>{
        const steps:Command[]=[{type:'browse',area:pair.area}]
        if(pair.area==='use')steps.push({type:'replace',pair:pair.id})
        store.commit(steps,'Inspect scenario turn')
        requestView(baseView(currentView()),undefined,true)
      }
    })
  }
  render(store.getSnapshot())
  store.subscribe((s,event)=>{
    applied=event.label==='apply-setup' || (event.inspection && applied) ? s : undefined
    render(s)
  })
}
