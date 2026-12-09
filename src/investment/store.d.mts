import type {EngineeringPlan} from '../../study/field-guide.mjs'
import type {DecisionStore} from '../decision/store.ts'
import type {Command,Work,SetupRef} from '../decision/types.ts'
import type {FundingReading} from './funding.mjs'
import type {Amount,Branch,Investment,Lens} from './contract.mjs'
export type Panel='receipt'|'brief'|'funding'|'proposals'|'report'
export interface InvestmentContext {
  setup?:SetupRef;exampleFigures?:true;setupSelections?:Readonly<Record<string,string>>
  path:string[]; axes:{label:string;endpoints:string[]}[]; outcome:string; conditions:string;ruleStatus:string
  matrixRows:{row:string;column:string;outcome:string;selected?:boolean}[];persona:string;engineeringPlan?:EngineeringPlan|null
}
export interface HumanReading {demand:Amount;effective:Amount;hours:Amount;cost:Amount;costPerReview:Amount;minutesPerPaidReview:Amount;batchCost:Amount;secondDemand:Amount;secondHours:Amount;secondCost:Amount;totalHours:Amount;totalCost:Amount;blendedCost:Amount;gap:Amount;fundedCapacity:Amount;status:string}
export interface Receipt {human:HumanReading;known:number;total:Amount;model:Amount;missing:string[];missingInputs:{path:string;label:string}[];complete:boolean;prompt:string;rows:{id:string;label:string;value:Amount;basis:string;edit:string}[];calls:Amount}
export interface Projection {risk:ReturnType<typeof import('./model.mjs').bridge>;work:Work;rack:Work;investment:Investment;receipt:Receipt;funding:Record<Branch,FundingReading>}
export interface InvestmentPreview extends Projection {id:string;label:string;stale:boolean;baseRevision:number;full:boolean;base:Projection;target:{area:string;outcome:string;label:string;commands:Command[];layout:{rows?:boolean;cols?:boolean;transpose?:boolean}}|null;changes:{path:string;from:unknown;to:unknown}[];raw:Record<string,string>;errors:Record<string,string>}
export interface InvestmentState extends Projection {revision:number;context:InvestmentContext;preview:InvestmentPreview|null;panel:Panel|null;notice:string;canUndo:boolean;frozen:Readonly<{revision:number}>|null;lens:Lens}
export interface InvestmentStore {
  openSetup():void
  getSnapshot():InvestmentState;subscribe(fn:()=>void):()=>void;setContext(partial:Partial<InvestmentContext>):void
  open(id?:Panel,opener?:Element|null):void;close():void;openRack():void;acceptRack(changes:Partial<Work>):void;setLens(id:Lens):void;acceptLens():boolean;setPersona(persona:string):void
  edit(path:string,value:unknown,options?:{raw?:string;error?:string;label?:string}):void;editMany(entries:readonly (readonly [string,unknown])[],label?:string):void
  stage(id:string):boolean;rebase():void;apply():boolean;cancel():void;undo():void;save(report:object):void;dispose():void
}
export function createInvestmentStore(options?:{decisionStore?:DecisionStore;onOpenRack?:()=>void;onOpenSetup?:()=>void;onPersonaChange?:(persona:string)=>void}):InvestmentStore
