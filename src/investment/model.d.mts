import type {Work} from '../decision/types.ts'
import type {Amount,Investment} from './contract.mjs'
import type {HumanReading,Receipt} from './store.mjs'
export function humanWork(work:Work,investment:Investment):HumanReading
export function workUnits(investment:Investment):{unit:string;single:string;work:string;checked:string;one:string;incoming:string}
export function paidHours(amount:Amount):string
export function money(amount:Amount):string

export function operatingReceipt(work:Work,investment:Investment):Receipt
export function bridge(risk:Investment['risk']):{
  coverage:Amount;breakEvenDays:Amount;lowDays:Amount;highDays:Amount
  lowNet:Amount;highNet:Amount;lowGross:Amount;highGross:Amount
  exposureStanding:string;decision:{label:string;detail:string};owner:string;observation:string
}
