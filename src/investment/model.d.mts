import type {Work} from '../decision/types.ts'
import type {Amount,Investment} from './contract.mjs'
import type {HumanReading} from './store.mjs'
export function humanWork(work:Work,investment:Investment):HumanReading
export function paidHours(amount:Amount):string
export function money(amount:Amount):string
