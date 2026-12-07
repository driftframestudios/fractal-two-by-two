import type {ReactElement} from 'react'
import type {InvestmentStore} from './store.mjs'
export function InvestmentWorkbench(props:{store:InvestmentStore;showViewLink?:boolean;showLauncher?:boolean}):ReactElement
export function mountInvestment(element:HTMLElement,store:InvestmentStore,props?:{showViewLink?:boolean;showLauncher?:boolean}):()=>void
