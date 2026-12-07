import {createInvestmentStore,type InvestmentStore} from '../investment/store.mjs'
import {decisionScene} from '../../study/scene.mjs'
import {session} from './session'
import {describeAcceptedRule} from '../decision/rules'
let instance:InvestmentStore|undefined
export function moneyTools():InvestmentStore {
  if (instance) return instance
  const {store}=session()
  const money=createInvestmentStore({decisionStore:store,onOpenRack:()=>decisionScene.openRack(),
    onPersonaChange:label=>store.dispatch({type:'role',role:label==='AI engineering'?'engineering':'business'})})
  const update=()=>{
    const rule=describeAcceptedRule(store.getSnapshot())
    money.setContext({...decisionScene.describe(),ruleStatus:[rule.expression,rule.explanation,rule.next].filter(Boolean).join(' · ')})
  }
  update()
  store.subscribe(update)
  instance=money
  return money
}
