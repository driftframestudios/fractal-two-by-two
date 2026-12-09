import {operatingReceipt,bridge} from './model.mjs'
import {fundingComparison} from './funding.mjs'
import type {InvestmentState,Projection} from './store.mjs'

type Inputs = Pick<Projection,'work'|'investment'>
type PanelState = Omit<InvestmentState,keyof Projection|'revision'>

export function project({work,investment}:Inputs):Projection {
  return {work,investment,rack:{...work},receipt:operatingReceipt(work,investment),
    risk:bridge(investment.risk),funding:fundingComparison(work,investment)}
}

export function projectSnapshot(accepted:Inputs & {revision:number},panel:PanelState):InvestmentState {
  return {...project(accepted),revision:accepted.revision,...panel}
}
