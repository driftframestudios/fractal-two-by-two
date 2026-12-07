import {catalog,cellFor} from '../decision/catalog'
import {fromRack,initialWithOptions,writeScenario,type StoreOptions} from '../decision/exchange'
import type {DecisionStore} from '../decision/store'
import type {SceneSnapshot} from '../decision/scene'
import {failure,type Scenario,type Step} from '../decision/types'

export function adoptGuide(store:DecisionStore,snapshot:SceneSnapshot,options:StoreOptions) {
  const accepted=store.getSnapshot()
  const previous=accepted.setup?{...initialWithOptions(options),revision:accepted.revision}:accepted
  const finances=fromRack(previous,snapshot.work,options)
  if (!finances.ok) return finances
  const paths:Record<string,Step[]>={}
  for (const [destination,trail] of Object.entries(snapshot.paths)) {
    const steps:Step[]=[]
    for (const f of trail) {
      const pair=f.area==='use'?f.comparison:f.area, record=catalog.pairs.get(pair)
      const edge=record && cellFor(record,f.outcome)?.outcome.edge
      if (!edge) return failure('path',f.area,'path','The example’s return route changed.','Reopen the example from the Guide.')
      steps.push({edge,from:{area:f.area,pair,outcome:f.outcome,layout:f.layout??{}}})
    }
    paths[destination]=steps
  }
  const next:Scenario={...previous,...finances.value,area:snapshot.area,comparison:snapshot.comparison,role:snapshot.role,
    selections:snapshot.selections,layouts:snapshot.layouts,paths,rules:{}}
  return store.openScenario(writeScenario(next,options,{includeMemory:true}))
}
