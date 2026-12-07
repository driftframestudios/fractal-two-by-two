import type {ReactElement} from 'react'
import type {InvestmentStore} from './store.mjs'
export function InvestmentWorkbench(props:{store:InvestmentStore;showLauncher?:boolean}):ReactElement
export function mountInvestment(element:HTMLElement,store:InvestmentStore,props?:{showLauncher?:boolean}):()=>void
