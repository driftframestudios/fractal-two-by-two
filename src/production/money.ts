import {createInvestmentStore,type InvestmentStore} from '../investment/store.mjs'
import {decisionScene} from '../../study/scene.mjs'
import {session} from './session'
import {describeAcceptedRule} from '../decision/rules'
import {openSetup} from './setup-navigation'
import type {EngineeringPlan} from '../../study/field-guide.mjs'
let instance:InvestmentStore|undefined
export function moneyTools():InvestmentStore {
  if (instance) return instance
  const {store}=session()
  const money=createInvestmentStore({decisionStore:store,onOpenSetup:()=>openSetup(store.getSnapshot().setup),onOpenRack:()=>decisionScene.openRack(),
    onPersonaChange:label=>store.dispatch({type:'role',role:label==='AI engineering'?'engineering':'business'})})
  const plans=new Map<string,EngineeringPlan|null>()
  let key=store.getSnapshot().setup?.example??''
  const update=()=>{
    const accepted=store.getSnapshot().setup
    const next=accepted?.example??''
    if(next!==key){
      const plan=money.getSnapshot().context.engineeringPlan??null
      plans.set(key,plan)
      const selected=plan && next && plan.id.startsWith('field-'+next+'-')?plan:plans.get(next)??null
      key=next
      money.setContext({engineeringPlan:selected})
    }
    const rule=describeAcceptedRule(store.getSnapshot())
    money.setContext({...decisionScene.describe(),ruleStatus:[rule.expression,rule.explanation,rule.next].filter(Boolean).join(' · ')})
  }
  update()
  store.subscribe(update)
  instance=money
  return money
}
