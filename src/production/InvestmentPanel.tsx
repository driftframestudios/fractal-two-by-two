import {InvestmentWorkbench} from '../investment/Workbench.jsx'
import {moneyTools} from './money'
export default function InvestmentPanel() {
  return <InvestmentWorkbench store={moneyTools()}/>
}
