import type {ChoiceReading} from '../src/production/view-url.ts'
import type {DecisionScene} from '../src/decision/scene.ts'
import type {InvestmentContext} from '../src/investment/store.mjs'
import type {Role,Work} from '../src/decision/types.ts'
export const decisionScene:DecisionScene & {
  describe(): Omit<InvestmentContext,'ruleStatus'> & {
    area:string;comparison:string;outcomeId?:string;activityId?:string;role:Role;question:string;work:Work;presenting:boolean
  }
  caseActivity(method?:string):import('./engineering/reading-library.mjs').DecisionReading['activities'][string]|undefined
  engineeringReading(method?:string):{topic:import('./field-location.mjs').Topic;method?:string}|null
  showDemo(request:{source:'engineering'|'setup'|'cost';example?:import('./field-location.mjs').Example;variant:0|1;play:boolean}|null):void
  visibleView():{presenting:boolean;projection:import('../src/production/view-url.ts').Projection;matrix:boolean;guide:string|null;choice:ChoiceReading|null}
  revealView(view:{manual?:boolean;presenting:boolean;projection:import('../src/production/view-url.ts').Projection;matrix:boolean;guide:string|null;choice?:ChoiceReading;closeChoice?:boolean}):boolean
  hasWorkDraft():boolean
  openRack():void
  setReviewTotals(value?:{reading:string;amount:string}):void
}
