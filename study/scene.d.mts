import type {DecisionScene} from '../src/decision/scene.ts'
import type {InvestmentContext} from '../src/investment/store.mjs'
import type {Role,Work} from '../src/decision/types.ts'
export const decisionScene:DecisionScene & {
  describe(): Omit<InvestmentContext,'ruleStatus'> & {
    area:string;comparison:string;outcomeId?:string;activityId?:string;role:Role;question:string;work:Work;presenting:boolean
  }
  openRack():void
  setReviewTotals(value?:{reading:string;amount:string}):void
}
