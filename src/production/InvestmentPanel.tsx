import {useLayoutEffect} from 'react'
import {InvestmentWorkbench} from '../investment/Workbench.jsx'
import {moneyTools} from './money'
import {currentView,requestView,watchView} from './view-state'
import {costPanes} from './view-url'
export default function InvestmentPanel() {
  const store=moneyTools()
  useLayoutEffect(()=>{
    let restoring=false,last=store.getSnapshot().panel
    const receive=()=>{
      const route=currentView()
      if(route.view!=='cost' || route.demo)return
      const pane=costPanes.find(p=>p===route.pane)??null
      if(store.getSnapshot().panel===pane)return
      restoring=true
      try {if(pane)store.open(pane);else store.close();last=pane} finally {restoring=false}
    }
    receive()
    const stopRoute=watchView(receive),stopStore=store.subscribe(()=>{
      const next=store.getSnapshot().panel,route=currentView()
      if(restoring || last===next || route.view!=='cost')return
      last=next;requestView({...route,pane:next??undefined})
    })
    return ()=>{stopRoute();stopStore();if(store.getSnapshot().panel)store.close()}
  },[store])
  return <>
    <InvestmentWorkbench store={store}/>
    <div className="work-example">
      <span>How does a slower review pace affect staffing? · Example with AI replies</span>
      <button type="button" data-show-cube="" onClick={e=>requestView({...currentView(),pane:undefined,demo:'work'},e.currentTarget)}>Show on cube</button>
    </div>
  </>
}
