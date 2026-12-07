import type {Work} from '../decision/types.ts'
import type {Example} from '../../study/field-location.mjs'
import type {SetupDefinition} from '../../study/engineering/setups.mjs'
export type Amount = number | null
export type Lens = 'reliability/v1'|'finance/v1'|'evidence/v1'|'adoption/v1'
export type Branch = 'baseline'|'pilot'|'rollout'
export interface Initiative {setup:Amount;training:Amount;recurring:Amount;reserve:Amount;owner:string}
export interface Investment {
  version:1;example:'review-queue/v1'|'staged-patching/v1'|`guide/${Example}/${0|1}/v1`;lastProposal:string;lens:Lens
  operating:{incoming:Amount;reviewShare:Amount;cacheShare:Amount;inputTokens:Amount;outputTokens:Amount;inputPrice:Amount;outputPrice:Amount;retrievalShare:Amount;retrievalPrice:Amount;infrastructure:Amount;reviewMultiple:Amount;rateCard:string;period:string}
  human:{basis:'productive'|'paid';unit:'minutes'|'perHour';entry:Amount;utilization:Amount;task:string;standing:'estimate'|'sample';source:string;secondShare:Amount;secondMinutes:Amount;secondRate:Amount}
  risk:{coverageStanding:'observed'|'illustrative';covered:Amount;eligible:Amount;observation:string;source:string;window:string;scope:string;dependency:string;incidentBasis:'coverage'|'scenario'|'records';incidentSource:string;avoidedLow:Amount;avoidedHigh:Amount;lossPerDay:Amount;annualProgram:Amount;owner:string;checkpoint:string;choice:'pilot'|'process'|'program'}
  funding:Record<Branch,Initiative>&{months:Amount;fundedHours:Amount;rolloutShare:Amount;finance:boolean;principal:Amount;term:Amount;apr:Amount;monthlyBenefit:Amount}
  change:{accepted:boolean;people:string;process:string;owner:string;support:string;readiness:string;checkpoint:string;measure:string;hours:Amount;rate:Amount;funding:'additional'|'funded'}
}
export const VERSION:1
export function setupFor(investment:Investment): (SetupDefinition & {variant:0|1;choice:SetupDefinition['variants'][number]})|undefined
export function initialInvestment():Investment
export function initialWork():Work
export function decodeInvestment(raw:unknown):Investment
export function decodeWork(raw:unknown):Work
export function acceptRack(prior:{work:Work;investment:unknown},next:Partial<Work>):{work:Work;investment:Investment}
export function validatePair(work:unknown,investment:unknown):void
export function normalizeEditing(work:Work,investment:Investment):{work:Work;investment:Investment}
export function fieldError(path:string,value:unknown):string
export function effectivePace(human:Investment['human'],work:Work):Amount
export function reviews(o:Investment['operating']):Amount
export function product(...v:Amount[]):Amount
export function quotient(a:Amount,b:Amount):Amount
