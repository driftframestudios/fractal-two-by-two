import {mountDecisionTools,type DecisionStore} from '../decision/mount.ts'
import {decisionScene} from '../../study/scene.mjs'
import {initialInvestment,decodeInvestment,acceptRack,validatePair} from '../investment/contract.mjs'
import type {SceneSnapshot} from '../decision/scene.ts'
import {adoptGuide} from './adopt'
import {mountSetupNavigation} from './setup-navigation'
import {setups} from '../../study/engineering/setups.mjs'
import {humanWork,money,paidHours} from '../investment/model.mjs'
const options={investment:{initial:initialInvestment,decode:decodeInvestment,acceptRack,validatePair}}

export interface Session {store:DecisionStore; parking:HTMLElement; editor:HTMLElement}
let running:Session|undefined
export function session():Session {
  if (running) return running
  const parking=document.createElement('div')
  parking.hidden=true
  document.body.append(parking)
  mountDecisionTools(parking,decisionScene,store=>{
    running={store,parking,editor:parking.querySelector('.decision-tools')!}
    mountSetupNavigation(document.querySelector<HTMLElement>('#decision-stage')!,store)
    const reviewTotals=()=>{
      const s=store.getSnapshot(),i=decodeInvestment(s.investment ?? initialInvestment())
      if (i.human.secondShare===0) {decisionScene.setReviewTotals();return}
      const h=humanWork(s.work,i)
      const label=s.setup?setups[s.setup.example].work:'Checking AI replies'
      decisionScene.setReviewTotals({reading:label+' · all passes · '+paidHours(h.totalHours)+' · '+money(h.totalCost)+' per month',
        amount:h.totalCost===null?'Estimate open':money(h.totalCost)+' / month'})
    }
    reviewTotals()
    store.subscribe(reviewTotals)
    const showRecovery=()=>{
      const opener=document.querySelector<HTMLButtonElement>('.lab-tools [data-tool=decision]')
      if (store.getProblem() && opener && running?.editor.parentElement===parking) opener.click()
    }
    store.subscribeProblems(showRecovery)
    let adoptedRevision:number|undefined
    document.querySelector('#decision-stage')!.addEventListener('decision-adopt',event=>{
      const request=(event as CustomEvent<{undo?:boolean;snapshot:SceneSnapshot;handled:boolean;ok:boolean;message:string}>).detail
      request.handled=true
      if (request.undo && adoptedRevision!==store.getSnapshot().revision) {
        request.message='A later change is already accepted. Keep this setup or reopen the earlier decision in history.'
        return
      }
      const before=store.getSnapshot()
      const result=request.undo?store.undo():adoptGuide(store,request.snapshot,options)
      request.ok=result.ok
      if (!result.ok) request.message=result.error.message
      adoptedRevision=result.ok && !request.undo && result.value!==before ? result.value.revision:undefined
    })
    if (store.getProblem()) queueMicrotask(showRecovery)
  },options)
  return running!
}
