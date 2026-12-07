import type {Work} from '../decision/types.ts'
import type {Amount,Branch,Investment} from './contract.mjs'
export interface FundingReading {
  hours:Amount;funded:Amount;gap:Amount;extra:Amount;total:Amount;known:number;complete:boolean
  monthlyWorkValue:Amount;monthlyFundedValue:Amount;months:Amount;owner:string;missing:string[];scale:Amount;payback:Amount
  lines:{label:string;value:Amount;known?:number;detail:string}[]
}
export function fundingComparison(work:Work,investment:Investment):Record<Branch,FundingReading>
