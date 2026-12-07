import type {Work} from '../decision/types.ts'
import type {SetupInputs} from '../../study/engineering/setups.mjs'
import type {Amount,Investment} from './contract.mjs'
export type BudgetInputs=Record<keyof SetupInputs,Amount>
export function setupBudget(example:string,variant:0|1,inputs?:Partial<BudgetInputs>):{work:Work;investment:Investment}
export function budgetInputs(work:Work,investment:Investment):BudgetInputs
