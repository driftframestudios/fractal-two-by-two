import type {Work} from '../decision/types.ts'
import type {Amount,Investment} from './contract.mjs'
import type {HumanReading} from './store.mjs'
export function humanWork(work:Work,investment:Investment):HumanReading
export function workUnits(investment:Investment):{unit:string;single:string;work:string;checked:string;one:string;incoming:string}
export function paidHours(amount:Amount):string
export function money(amount:Amount):string
